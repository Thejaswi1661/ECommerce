import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/Home.css';
import './styles/AdminDashboard.css';
import './styles/UserDashboard.css';
import './styles/Cart.css';
import './styles/Products.css';
import './styles/AuthPages.css';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </React.StrictMode>
);

