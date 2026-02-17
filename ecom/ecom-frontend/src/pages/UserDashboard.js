import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { orderService } from '../services/api';
import { ThemeContext } from '../context/ThemeContext';

const UserDashboard = () => {
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [message, setMessage] = useState('');
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchOrders = useCallback(async () => {
    if (!storedUser.id) return;
    setLoading(true);
    try {
      const response = await orderService.getOrdersByUserId(storedUser.id);
      setOrders(response.data || []);
    } catch (error) {
      setMessage('Failed to load orders');
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, [storedUser.id]);

  useEffect(() => {
    if (!storedUser.id) {
      navigate('/login');
    } else {
      setUser(storedUser);
      fetchOrders();
    }
  }, [storedUser.id, navigate, fetchOrders]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  const getStatusColor = useCallback((status) => {
    const statusMap = {
      'PLACED': 'status-placed',
      'DISPATCHED': 'status-dispatched',
      'DELIVERED': 'status-delivered',
    };
    return statusMap[status] || 'status-placed';
  }, []);

  if (!user) return <div className="loading">Loading...</div>;

  return (
    <div className="user-dashboard-container">
      {/* Navbar */}
      <nav className="user-navbar">
        <div className="user-nav-left">
          <h1>✨ BeautyHub</h1>
          <Link to="/home" className="nav-link">Shop</Link>
          <Link to="/cart" className="nav-link">Cart</Link>
        </div>
        <div className="user-nav-right">
          <button 
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <div className="user-menu-dropdown">
            <button 
              className="user-menu-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              👤
            </button>
            {showDropdown && (
              <div className="dropdown-menu-user">
                <p className="dropdown-user-name">{user?.name}</p>
                <p className="dropdown-user-email">{user?.email}</p>
                {user?.role === 'ADMIN' && (
                  <>
                    <hr className="dropdown-divider" />
                    <Link to="/admin" className="dropdown-admin-link">
                      👨‍💼 Admin Panel
                    </Link>
                  </>
                )}
                <hr className="dropdown-divider" />
                <button 
                  className="dropdown-logout-btn"
                  onClick={handleLogout}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Message Alert */}
      {message && (
        <div className="message-banner">
          <p>{message}</p>
          <button onClick={() => setMessage('')} className="close-banner">✕</button>
        </div>
      )}

      <div className="user-dashboard-content">
        {/* Profile Section */}
        <section className="profile-section">
          <h2>👤 My Profile</h2>
          <div className="profile-card">
            <div className="profile-item">
              <span className="profile-label">Name</span>
              <span className="profile-value">{user?.name}</span>
            </div>
            <div className="profile-item">
              <span className="profile-label">Email</span>
              <span className="profile-value">{user?.email}</span>
            </div>
            <div className="profile-item">
              <span className="profile-label">Role</span>
              <span className="profile-value">{user?.role || 'USER'}</span>
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="quick-actions-section">
          <h2>⚡ Quick Actions</h2>
          <div className="actions-grid">
            <Link to="/home" className="action-card">
              <div className="action-icon">🛍️</div>
              <p>Continue Shopping</p>
            </Link>
            <Link to="/cart" className="action-card">
              <div className="action-icon">🛒</div>
              <p>View Cart</p>
            </Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="action-card">
                <div className="action-icon">👨‍💼</div>
                <p>Admin Panel</p>
              </Link>
            )}
          </div>
        </section>

        {/* Orders Section */}
        <section className="orders-section">
          <h2>📋 Order History</h2>
          {loading ? (
            <p className="loading-text">Loading orders...</p>
          ) : orders.length > 0 ? (
            <div className="orders-list">
              {orders.map((order) => (
                <div key={order.id} className="order-card">
                  <div className="order-header">
                    <div className="order-id-section">
                      <h4>Order #{order.id?.substring(0, 8)}</h4>
                      <span className={`order-status-badge ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                  <div className="order-details">
                    <div className="order-detail-row">
                      <span className="detail-label">Total Price:</span>
                      <span className="detail-value price">₹{order.totalPrice?.toFixed(2)}</span>
                    </div>
                    <div className="order-detail-row">
                      <span className="detail-label">Items:</span>
                      <span className="detail-value">{order.items?.length || 0}</span>
                    </div>
                    {order.items && order.items.length > 0 && (
                      <div className="order-items">
                        <p className="items-label">Items in order:</p>
                        <ul className="items-list">
                          {order.items.map((item, idx) => (
                            <li key={idx}>
                              Product ID: {item.productId?.substring(0, 8)}... × {item.quantity}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-orders">
              <p>No orders yet</p>
              <Link to="/home" className="shop-btn">Start Shopping</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default UserDashboard;
