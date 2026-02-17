import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { productService, cartService, categoryService } from '../services/api';

const Home = () => {
  const [user, setUser] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      console.log(' Fetching products from backend...');
      const response = await productService.getAll();
      console.log(' Products received:', response.data);
      setProducts(response.data || []);
    } catch (error) {
      console.error(' Error fetching products:', error);
      setError('Failed to load products');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (err) {
      console.error('Error fetching categories:', err);
      setCategories([]);
    }
  }, []);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      navigate('/login');
    } else {
      setUser(JSON.parse(storedUser));
      fetchProducts();
      fetchCategories();
    }
  }, [navigate, fetchProducts, fetchCategories]);

  const handleAddToCart = useCallback(async (product) => {
    try {
      await cartService.addToCart(user.id, {
        productId: product.id,
        quantity: 1,
      });
      setMessage(`${product.name} added to cart!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setMessage('Failed to add to cart');
    }
  }, [user?.id]);

  const handleCategoryClick = useCallback((cat) => {
    navigate(`/products?category=${cat.id}`);
  }, [navigate]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  if (!user) return <div>Loading...</div>;

  return (
    <div className="home-container">
      <nav className="navbar">
        <div className="nav-left">
          <h1 className="logo"> BeautyHub</h1>
          <input type="text" className="search-bar" placeholder="Search products..." />
        </div>
        <div className="nav-right">
          <Link to="/cart" className="cart-link">🛒 Cart</Link>
          {user?.role === 'ADMIN' && <Link to="/admin" className="cart-link">👨‍💼 Admin</Link>}
          <div className="user-menu">
            <span className="user-name">{user.name}</span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
          </div>
        </div>
      </nav>

      {error && <p className="error-banner">{error}</p>}
      {message && <p className={`message ${message.includes('added') ? 'success' : 'error'}`}>{message}</p>}

      <div className="hero-section">
        <h2>Welcome to BeautyHub</h2>
        <p>Discover premium beauty products curated just for you</p>
      </div>

      <section className="categories-section">
        <h3>Shop By Category</h3>
        <div className="categories-grid">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <div 
                key={cat.id} 
                className="category-card"
                onClick={() => handleCategoryClick(cat)}
              >
                <div className="category-icon">🎨</div>
                <p className="category-name">{cat.name}</p>
              </div>
            ))
          ) : (
            <p className="empty-state">No categories available</p>
          )}
        </div>
      </section>

      <section className="featured-section">
        <h3>Featured Products</h3>
        {loading ? (
          <p className="loading-state">Loading products...</p>
        ) : products.length > 0 ? (
          <div className="products-grid">
            {products.slice(0, 8).map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-image">
                  <div className="image-placeholder">{product.category?.charAt(0)}</div>
                </div>
                <div className="product-info">
                  <h4>{product.name}</h4>
                  <p className="category">{product.category}</p>
                  <p className="price">₹{product.price}</p>
                  <p className="stock">Stock: {product.stock}</p>
                  <button 
                    className="add-btn"
                    onClick={() => handleAddToCart(product)}
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="empty-state">No products available. Please add products from the admin panel.</p>
        )}
      </section>
    </div>
  );
};

export default Home;
