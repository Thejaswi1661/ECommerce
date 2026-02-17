import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { productService, cartService, categoryService } from '../services/api';

const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const categoryId = searchParams.get('category'); // expects id

  const fetchCategories = useCallback(async () => {
    try {
      const res = await categoryService.getAll();
      setCategories(res.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setCategories([]);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productService.getAll();
      let list = response.data || [];
      if (categoryId) {
        list = list.filter(p => p.categoryId === categoryId);
      }
      setProducts(list);
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      setMessage('Failed to fetch products');
    } finally {
      setLoading(false);
    }
  }, [categoryId]);

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, [fetchCategories, fetchProducts]);

  const getCategoryName = useCallback((id) => {
    const c = categories.find(x => x.id === id);
    return c ? c.name : 'Category';
  }, [categories]);

  const handleAddToCart = useCallback(async (product) => {
    if (!user?.id) {
      setMessage('Please login to add to cart');
      return;
    }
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

  return (
    <div className="products-container">
      <nav className="top-nav">
        <button onClick={() => navigate('/home')} className="back-btn">← Back</button>
        <h2>{categoryId ? getCategoryName(categoryId) : 'All Products'}</h2>
      </nav>

      {message && <p className={`message ${message.includes('added') ? 'success' : 'error'}`}>{message}</p>}

      <div className="products-content">
        {loading ? (
          <p>Loading products...</p>
        ) : products.length > 0 ? (
          <div className="products-list">
            {products.map((product) => (
              <div key={product.id} className="product-item">
                <div className="product-image">
                  <div className="image-placeholder">{product.name?.charAt(0)}</div>
                </div>
                <h4>{product.name}</h4>
                <p className="category">{getCategoryName(product.categoryId)}</p>
                <p className="price">₹{product.price}</p>
                <p className="stock">Stock: {product.stock}</p>
                <button 
                  className="add-btn"
                  onClick={() => handleAddToCart(product)}
                  disabled={product.stock === 0}
                >
                  {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-products">No products found in this category.</p>
        )}
      </div>
    </div>
  );
};

export default Products;
