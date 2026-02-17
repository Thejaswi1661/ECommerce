import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

console.log('🔌 API initialized with base URL:', API_BASE_URL);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add request interceptor for logging and robust token extraction
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    // support common token field names
    const token =
      user?.token ||
      user?.accessToken ||
      user?.access_token ||
      user?.jwt ||
      user?.auth?.token ||
      (user?.data && (user.data.token || user.data.accessToken));

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      // warn if calling admin/protected endpoint without token
      const url = (config.url || '').toString();
      if (url.includes('/admin') || config.baseURL?.includes('/admin')) {
        console.warn('⚠️ No auth token found for admin request:', url);
      }
    }

    const fullUrl = `${config.baseURL}${config.url}`;
    console.log(`📤 [API Request] ${config.method?.toUpperCase()} ${fullUrl}`);
    console.log('   Headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('❌ [API Request Error]', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`📥 [API Response] ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ [API Error Details]', {
      message: error.message,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      url: error.config?.url,
      headers: error.config?.headers,
      code: error.code,
    });

    // Debug helpful info when backend returns 403 (forbidden)
    if (error.response?.status === 403) {
      try {
        const stored = localStorage.getItem('user') || '{}';
        const user = JSON.parse(stored);
        const token =
          user?.token ||
          user?.accessToken ||
          user?.access_token ||
          user?.jwt ||
          user?.auth?.token ||
          (user?.data && (user.data.token || user.data.accessToken));
        console.warn('⚠️ 403 Forbidden — auth token likely missing/invalid.');
        console.warn('LocalStorage user:', user);
        console.warn('Derived token (if any):', token);
      } catch (e) {
        console.warn('⚠️ 403 and failed to parse localStorage user', e);
      }
      console.warn('If you see this, ensure the user login returned a token and localStorage "user" includes it.');
    }

    // More specific error messages
    if (error.message === 'Network Error') {
      console.error('🌐 Network Error: Backend might not be running on http://localhost:8080');
    } else if (error.code === 'ECONNABORTED') {
      console.error('⏱️  Request timeout: Backend is taking too long to respond');
    } else if (error.response?.status === 0) {
      console.error('🔐 CORS Error: Check browser console for details');
    }

    return Promise.reject(error);
  }
);

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const productService = {
  getAll: () => {
    console.log('📦 Fetching all products');
    return api.get('/products');
  },
  getByCategory: (category) => {
    console.log(`📦 Fetching category: ${category}`);
    return api.get('/products', { params: { category } });
  },
};

export const cartService = {
  // New backend: POST /api/cart/add/{productId}?userId=...
  addToCart: (userId, item) => api.post(`/cart/add/${item.productId}`, null, { params: { userId } }),

  // Primary: GET /api/cart/get/{userId}
  // Fallbacks: /api/cart/{userId} then /api/cart?userId=...
  getCart: (userId) =>
    api.get(`/cart/get/${userId}`).catch((err) => {
      const status = err?.response?.status;
      console.warn(`GET /cart/get/${userId} failed (${status}), trying fallbacks`);
      if (status === 400 || status === 404) {
        return api.get(`/cart/${userId}`).catch((err2) => {
          const status2 = err2?.response?.status;
          if (status2 === 400 || status2 === 404) {
            return api.get('/cart', { params: { userId } });
          }
          return Promise.reject(err2);
        });
      }
      return Promise.reject(err);
    }),

  // <-- updated: try JSON body first, fallback to legacy ?quantity param on 400/404
  updateCartItem: (userId, productId, quantity) =>
    api.put(`/cart/update/${userId}/${productId}`, { quantity }).catch((err) => {
      const status = err?.response?.status;
      if (status === 400 || status === 404) {
        console.warn(`PUT /cart/update failed (${status}), falling back to legacy endpoint`);
        return api.put(`/cart/${userId}/${productId}`, null, { params: { quantity } });
      }
      return Promise.reject(err);
    }),

  removeFromCart: (userId, productId) => api.delete(`/cart/${userId}/${productId}`),
  clearCart: (userId) => api.delete(`/cart/${userId}`),

  // Accept optional payload { useWallet: boolean, walletAmount: number }
  placeOrder: (userId, payload = {}) => api.post(`/orders/${userId}`, payload),
};

// Add category service for admin
export const categoryService = {
  getAll: () => api.get('/admin/categories'),
  addCategory: (data) => api.post('/admin/categories', data),
};

export const adminService = {
  addProduct: (data) => api.post('/admin/products', data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}`),
  updatePrice: (id, price) => api.put(`/admin/products/${id}/price`, { price }),
  updateStock: (id, stock) => api.put(`/admin/products/${id}/stock`, { stock }),
  getOrders: () => api.get('/orders'),
  updateOrderStatus: (id, status) => api.put(`/admin/orders/${id}/status`, { status }),
  getOrderCountForProduct: (productId) => api.get(`/admin/products/${productId}/order-count`),
  updateProduct: (id, data) => api.put(`/admin/products/${id}`, data),
};

export const orderService = {
  getOrdersByUserId: (userId) => api.get(`/orders/user/${userId}`),
  getOrderDetails: (orderId) => api.get(`/orders/${orderId}`),
  cancelOrder: (orderId) => api.delete(`/orders/${orderId}`),
  reorder: (orderId) => api.post(`/orders/${orderId}/reorder`),
};

export default api;
