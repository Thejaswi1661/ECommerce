import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { cartService, productService } from '../services/api';

const Cart = () => {
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [wallet, setWallet] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchCart = useCallback(async () => {
    if (!user?.id) return; // guard if no user
    setLoading(true);
    try {
      const response = await cartService.getCart(user.id);
      setCartItems(response.data.items || []);
      
      const allProducts = await productService.getAll();
      const productMap = {};
      (allProducts.data || []).forEach(p => {
        productMap[p.id] = p;
      });
      setProducts(productMap);
      setMessage('');
    } catch (error) {
      // Robust error handling: show backend message if available and clear cart UI
      console.error('Error loading cart:', error);
      const backendMsg = error?.response?.data?.error || error?.response?.data?.message || error.message;
      setMessage(backendMsg || 'Failed to load cart');
      setCartItems([]);    // avoid crashes in UI
      setProducts({});
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  const loadWallet = useCallback(() => {
    const saved = localStorage.getItem(`wallet_${user.id}`);
    if (saved != null) {
      setWallet(parseFloat(saved));
    } else {
      const initial = 1000; // default starting balance
      localStorage.setItem(`wallet_${user.id}`, String(initial));
      setWallet(initial);
    }
  }, [user.id]);

  useEffect(() => {
    if (!user.id) {
      navigate('/login');
      return;
    }
    loadWallet();
    fetchCart();
  }, [user.id, navigate, fetchCart, loadWallet]);

  const handleUpdateQuantity = useCallback(async (productId, quantity) => {
    try {
      if (quantity <= 0) {
        await cartService.removeFromCart(user.id, productId);
        setMessage('Item removed from cart');
      } else {
        await cartService.updateCartItem(user.id, productId, quantity);
        setMessage('Cart updated!');
      }
      fetchCart();
    } catch (error) {
      // show detailed backend response in console and user-friendly message
      console.error('Update quantity failed:', error?.response?.data || error.message || error);
      const backendMsg = error?.response?.data?.error || error?.response?.data?.message;
      setMessage(backendMsg || 'Failed to update cart');
    }
  }, [user.id, fetchCart]);

  const handleRemoveItem = useCallback(async (productId) => {
    try {
      await cartService.removeFromCart(user.id, productId);
      setMessage('Item removed from cart');
      fetchCart();
    } catch (error) {
      setMessage('Failed to remove item');
    }
  }, [user.id, fetchCart]);

  // updated: finishOrder accepts autoClose flag
  const finishOrder = useCallback((useWallet, total, autoClose = true) => {
    const savedKey = `wallet_${user.id}`;
    const saved = parseFloat(localStorage.getItem(savedKey) || '0');
    const newBal = +(Math.max(0, saved - total)).toFixed(2);
    localStorage.setItem(savedKey, String(newBal));
    setWallet(newBal);

    const days = Math.floor(2 + Math.random() * 5); // 2-6 days
    const d = new Date();
    d.setDate(d.getDate() + days);
    setDeliveryDate(d.toDateString());
    setShowSuccess(true);

    if (autoClose) {
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/home');
      }, 3500);
    }
  }, [navigate, user.id]);

  // moved calculateTotal earlier (unchanged)
  const calculateTotal = useCallback(() => {
    return cartItems.reduce((total, item) => {
      const product = products[item.productId];
      return total + (product ? item.quantity * product.price : 0);
    }, 0);
  }, [cartItems, products]);

  // updated: accept autoClose flag and pass to finishOrder
  const placeOrderRequest = useCallback(async (useWallet, autoClose = true) => {
    const total = calculateTotal();
    try {
      await cartService.placeOrder(user.id, { useWallet: !!useWallet, walletAmount: total });
      finishOrder(useWallet, total, autoClose);
      fetchCart();
    } catch (error) {
      console.error('Place order failed:', error?.response?.data || error.message || error);

      // If forbidden, help the user: likely missing/invalid token
      if (error?.response?.status === 403) {
        setMessage('Not authorized — please login again.');
        setTimeout(() => navigate('/login'), 1200);
        return;
      }

      setMessage(error?.response?.data?.error || 'Failed to place order');
    }
  }, [user.id, calculateTotal, fetchCart, finishOrder, navigate]);

  // <-- ADD: handlePlaceOrder wrapper used by UI (Place Order - Pay Later)
  const handlePlaceOrder = useCallback(async () => {
    // place order without using wallet; autoClose modal
    await placeOrderRequest(false, true);
  }, [placeOrderRequest]);

  // Replaced handler: optimistic wallet payment (deduct locally, show success modal, call backend in background)
  const handlePayWithWallet = useCallback(async () => {
    const total = calculateTotal();
    if (wallet < total) {
      setMessage('Insufficient wallet balance');
      return;
    }

    // Optimistically deduct wallet locally and persist
    const savedKey = `wallet_${user.id}`;
    const saved = parseFloat(localStorage.getItem(savedKey) || '0');
    const newBal = +(Math.max(0, saved - total)).toFixed(2);
    localStorage.setItem(savedKey, String(newBal));
    setWallet(newBal);

    // Show success modal (do not auto-close; user can return home)
    finishOrder(true, total, false);

    // Fire-and-forget backend call: do not redirect on 403, surface non-blocking message on error
    cartService.placeOrder(user.id, { useWallet: true, walletAmount: total })
      .then(() => {
        // refresh cart after backend confirms
        fetchCart();
      })
      .catch((err) => {
        console.error('Background placeOrder failed:', err?.response?.data || err.message || err);
        const backendMsg = err?.response?.data?.error || err?.response?.data?.message;
        // surface a non-blocking message but do NOT logout/redirect
        setMessage(backendMsg || 'Payment processed locally but server update failed.');
      });
  }, [wallet, calculateTotal, finishOrder, user.id, fetchCart]);

  if (loading) return <div className="loading">Loading cart...</div>;

  if (!user.id) return <div>Redirecting...</div>;

  return (
    <div className="cart-container">
      <nav className="cart-navbar">
        <button onClick={() => navigate('/home')} className="back-btn">← Back</button>
        <h1>Shopping Cart</h1>
      </nav>

      {message && <p className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>{message}</p>}

      <div className="cart-content">
        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <p>Your cart is empty</p>
            <button onClick={() => navigate('/home')} className="continue-btn">Continue Shopping</button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cartItems.map((item) => {
                const product = products[item.productId];
                return product ? (
                  <div key={item.productId} className="cart-item">
                    <div className="item-image">
                      <div className="image-placeholder">{product.category?.charAt(0)}</div>
                    </div>
                    <div className="item-details">
                      <h4>{product.name}</h4>
                      <p className="category">{product.category}</p>
                      <p className="price">₹{product.price}</p>
                    </div>
                    <div className="item-quantity">
                      <button onClick={() => handleUpdateQuantity(item.productId, item.quantity - 1)}>−</button>
                      <span>{item.quantity}</span>
                      <button onClick={() => handleUpdateQuantity(item.productId, item.quantity + 1)}>+</button>
                    </div>
                    <div className="item-total">
                      <p className="subtotal">₹{(item.quantity * product.price).toFixed(2)}</p>
                    </div>
                    <button 
                      onClick={() => handleRemoveItem(item.productId)} 
                      className="remove-btn"
                    >
                      🗑️
                    </button>
                  </div>
                ) : null;
              })}
            </div>

            <div className="cart-summary">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Wallet Balance:</span>
                <span>₹{wallet.toFixed(2)}</span>
              </div>
              <div className="summary-divider"></div>
              <div className="summary-total">
                <span>Total:</span>
                <span>₹{calculateTotal().toFixed(2)}</span>
              </div>
              <button onClick={handlePayWithWallet} className="checkout-btn">Pay with Wallet</button>
              <button onClick={handlePlaceOrder} className="continue-shopping-btn">Place Order (Pay Later)</button>
              <button onClick={() => navigate('/home')} className="continue-shopping-btn">Continue Shopping</button>
            </div>
          </div>
        )}
      </div>

      {/* Success Modal */}
      {showSuccess && (
        <div className="order-success-overlay">
          <div className="order-success-modal">
            <div className="confetti">🎉✨🎊</div>
            <h2>Payment Successful</h2>
            <p>Your order has been placed.</p>
            <p>Approximate delivery: <strong>{deliveryDate}</strong></p>
            <button
              className="return-home-btn"
              onClick={() => {
                setShowSuccess(false);
                navigate('/home');
              }}
            >
              Return to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
