import React, { useState, useEffect, useContext, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService, productService, categoryService } from '../services/api';
import { ThemeContext } from '../context/ThemeContext';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('categories');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', categoryId: '', price: '', stock: '' });
  const [editProduct, setEditProduct] = useState(null); // State for editing a product
  const { isDark, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    // Redirect non-admin users to /home
    if (!user.id || user.role !== 'ADMIN') {
      navigate('/home');
    } else {
      fetchCategories();
      fetchProducts();
      fetchOrders();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id, user.role, navigate]);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (error) {
      setMessage('Failed to fetch categories');
      console.error('Error:', error);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const res = await productService.getAll();
      setProducts(res.data || []);
    } catch (error) {
      setMessage('Failed to fetch products');
      console.error('Error:', error);
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await adminService.getOrders();
      setOrders(res.data || []);
    } catch (error) {
      setMessage('Failed to fetch orders');
      console.error('Error:', error);
    }
  }, []);

  const handleAddCategory = useCallback(async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) {
      setMessage('Category name cannot be empty');
      return;
    }
    try {
      await categoryService.addCategory({ name: newCategory });
      setMessage('Category added successfully!');
      setNewCategory('');
      fetchCategories();
    } catch (error) {
      setMessage('Failed to add category');
      console.error('Error:', error);
    }
  }, [newCategory, fetchCategories]);

  const handleAddProduct = useCallback(async (e) => {
    e.preventDefault();
    if (!newProduct.categoryId) {
      setMessage('Please select a category');
      return;
    }
    try {
      await adminService.addProduct({
        ...newProduct,
        price: parseFloat(newProduct.price),
        stock: parseInt(newProduct.stock, 10),
      });
      setMessage('Product added successfully!');
      setNewProduct({ name: '', categoryId: '', price: '', stock: '' });
      fetchProducts();
    } catch (error) {
      setMessage('Failed to add product');
      console.error('Error:', error);
    }
  }, [newProduct, fetchProducts]);

  const handleDeleteProduct = useCallback(async (productId) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await adminService.deleteProduct(productId);
      setMessage('Product deleted successfully!');
      fetchProducts();
    } catch (error) {
      setMessage('Failed to delete product');
      console.error('Error:', error);
    }
  }, [fetchProducts]);

  const handleEditProduct = useCallback((product) => {
    setEditProduct(product); // Set the product to be edited
  }, []);

  const handleUpdateProduct = useCallback(async (e) => {
    e.preventDefault();
    if (!editProduct.name || !editProduct.categoryId || !editProduct.price || !editProduct.stock) {
      setMessage('All fields are required');
      return;
    }
    try {
      // Ensure the payload matches the backend's expected structure
      const payload = {
        name: editProduct.name,
        categoryId: editProduct.categoryId,
        price: parseFloat(editProduct.price),
        stock: parseInt(editProduct.stock, 10),
      };

      // Call the updateProduct API
      await adminService.updateProduct(editProduct.id, payload);

      setMessage('Product updated successfully!');
      setEditProduct(null); // Close the edit form
      fetchProducts(); // Refresh the product list
    } catch (error) {
      setMessage('Failed to update product');
      console.error('Error:', error);
    }
  }, [editProduct, fetchProducts]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('user');
    navigate('/login');
  }, [navigate]);

  return (
    <div className="admin-container">
      {/* Navbar */}
      <nav className="admin-navbar">
        <div className="navbar-left">
          <h1 className="admin-logo">BeautyHub Admin</h1>
        </div>
        <div className="navbar-right">
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={isDark ? 'Light Mode' : 'Dark Mode'}
          >
            {isDark ? '☀️' : '🌙'}
          </button>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="admin-layout">
        {/* Sidebar */}
        <aside className="admin-sidebar">
          <button
            className={`sidebar-btn ${activeTab === 'categories' ? 'active' : ''}`}
            onClick={() => setActiveTab('categories')}
          >
            📂 Categories
          </button>
          <button
            className={`sidebar-btn ${activeTab === 'products' ? 'active' : ''}`}
            onClick={() => setActiveTab('products')}
          >
            📦 Products
          </button>
          <button
            className={`sidebar-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Orders
          </button>
        </aside>

        {/* Content */}
        <main className="admin-content">
          {message && (
            <div className={`message ${message.includes('successfully') ? 'success' : 'error'}`}>
              <p>{message}</p>
              <button onClick={() => setMessage('')} className="close-msg">✕</button>
            </div>
          )}

          {/* Categories Tab */}
          {activeTab === 'categories' && (
            <section className="content-section">
              <h2>📂 Manage Categories</h2>
              <form onSubmit={handleAddCategory} className="form">
                <input
                  type="text"
                  placeholder="Category Name"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="input"
                />
                <button type="submit" className="btn-primary">+ Add Category</button>
              </form>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>ID</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((cat) => (
                      <tr key={cat.id}>
                        <td>{cat.name}</td>
                        <td>{cat.id}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Products Tab */}
          {activeTab === 'products' && (
            <section className="content-section">
              <h2>📦 Manage Products</h2>
              {editProduct ? (
                <form onSubmit={handleUpdateProduct} className="form">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={editProduct.name}
                    onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                    className="input"
                  />
                  <select
                    value={editProduct.categoryId}
                    onChange={(e) => setEditProduct({ ...editProduct, categoryId: e.target.value })}
                    className="input"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Price"
                    value={editProduct.price}
                    onChange={(e) => setEditProduct({ ...editProduct, price: e.target.value })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={editProduct.stock}
                    onChange={(e) => setEditProduct({ ...editProduct, stock: e.target.value })}
                    className="input"
                  />
                  <button type="submit" className="btn-primary">Update Product</button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => setEditProduct(null)}
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <form onSubmit={handleAddProduct} className="form">
                  <input
                    type="text"
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                    className="input"
                  />
                  <select
                    value={newProduct.categoryId}
                    onChange={(e) => setNewProduct({ ...newProduct, categoryId: e.target.value })}
                    className="input"
                  >
                    <option value="">Select Category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  <input
                    type="number"
                    placeholder="Price"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    className="input"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    className="input"
                  />
                  <button type="submit" className="btn-primary">+ Add Product</button>
                </form>
              )}
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>{product.name}</td>
                        <td>{categories.find((cat) => cat.id === product.categoryId)?.name || 'Unknown'}</td>
                        <td>₹{product.price}</td>
                        <td>{product.stock}</td>
                        <td>
                          <button
                            className="btn-edit"
                            onClick={() => handleEditProduct(product)}
                          >
                            Edit
                          </button>
                          <button
                            className="btn-delete"
                            onClick={() => handleDeleteProduct(product.id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <section className="content-section">
              <h2>📋 Manage Orders</h2>
              <div className="table-wrapper">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>User ID</th>
                      <th>Total Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => (
                      <tr key={order.id}>
                        <td>{order.id}</td>
                        <td>{order.userId}</td>
                        <td>₹{order.totalPrice}</td>
                        <td>{order.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
