import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from '../services/api';
import '../styles/AuthPages.css';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors = {};
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email is invalid';
    if (!formData.password) newErrors.password = 'Password is required';
    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setErrors({ ...errors, [name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await authService.login(formData);
      const respData = response.data || {};

      // Try to extract token and user object robustly
      const token =
        respData?.token ||
        respData?.accessToken ||
        respData?.access_token ||
        respData?.jwt ||
        response.headers?.authorization?.split?.(' ')[1] ||
        response.headers?.Authorization?.split?.(' ')[1];

      // Accept user object from either respData.user or respData itself
      const userObj = respData?.user || respData;

      // Accept role from userObj or respData, normalize to string
      let roleValue = userObj?.role || respData?.role || '';
      if (!roleValue) {
        const rolesArr = userObj?.roles || respData?.roles || userObj?.authorities || respData?.authorities;
        if (Array.isArray(rolesArr)) {
          roleValue = rolesArr.join(','); // flatten array to string
        }
      }
      roleValue = String(roleValue).toUpperCase();

      // Debug log for roleValue
      console.log('Extracted roleValue:', roleValue);

      // If no user id or email, treat as failed login
      if (!userObj?.id && !userObj?.email) {
        setMessage('Login failed. Invalid credentials or backend did not return user info.');
        setLoading(false);
        return;
      }

      // If no token, warn but allow login (for dev/test)
      if (!token) {
      } else {
        setMessage('Login successful!');
      }

      // Store user and token in localStorage
      const userToStore = { ...userObj, token, role: roleValue };
      localStorage.setItem('user', JSON.stringify(userToStore));

      // Redirect admin users to /admin, others to /home
      const isAdmin = roleValue.includes('ADMIN');
      const destination = isAdmin ? '/admin' : '/home';
      setTimeout(() => navigate(destination), 800);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Login failed. Invalid credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>Welcome Back</h2>

        {message && <p className={`message ${message.includes('successful') ? 'success' : 'error'}`}>{message}</p>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input id="email" aria-label="email" type="email" name="email" value={formData.email} onChange={handleChange} />
            {errors.email && <span className="error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input id="password" aria-label="password" type="password" name="password" value={formData.password} onChange={handleChange} />
            {errors.password && <span className="error">{errors.password}</span>}
          </div>

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{ marginTop: 12 }}>
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
