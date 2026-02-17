# BeautyHub - Startup Guide

## 📋 Prerequisites

- Java 21+ installed
- MongoDB running
- Node.js 18+ installed
- Port 8080 and 3000 available

## 🚀 Quick Start

### Terminal 1 - Start MongoDB
```bash
mongosh
```
You should see: `mongosh`

### Terminal 2 - Start Backend
```bash
cd c:\Users\304490\Downloads\project\ecom\ecom-backend
mvn spring-boot:run
```

You should see:
```
✅ BeautyHub Backend is Running!
📍 Server: http://localhost:8080
```

### Terminal 3 - Start Frontend
```bash
cd c:\Users\304490\Downloads\project\ecom\ecom-frontend
npm start
```

Browser will open at: `http://localhost:3000`

## 🧪 Test the Connection

Once all services are running:

1. **Check Backend Health**
   - Open: `http://localhost:8080/api/health`
   - Should return JSON with status "UP"

2. **Check Products API**
   - Open: `http://localhost:8080/api/products`
   - Should return empty array `[]`

3. **Frontend Should Load**
   - Open: `http://localhost:3000`
   - Should redirect to login page
   - Login works if backend is connected

## 📝 First Time Setup

1. **Register a User**
   - Go to Register page
   - Create account with any email/password
   - You'll be logged in automatically

2. **Create Admin User (Optional)**
   - In MongoDB, find the user
   - Change `role` field from "USER" to "ADMIN"
   - Reload page, access `/admin` route

3. **Add Products**
   - Go to Admin Dashboard
   - Add products with category
   - Products appear on home page

4. **Test Shopping**
   - Click category to see products
   - Click "Add to Cart"
   - View cart and place order
   - Order appears in dashboard

## 🔍 Troubleshooting

### Backend won't start
```bash
# Check if port 8080 is in use
netstat -ano | findstr :8080

# Kill process using port 8080
taskkill /PID <PID> /F
```

### MongoDB connection error
```bash
# Start MongoDB
mongosh

# Or check MongoDB is running
netstat -ano | findstr :27017
```

### Frontend shows "Failed to fetch products"
1. Check backend is running
2. Clear browser cache (Ctrl + Shift + Delete)
3. Check console errors (F12)
4. Verify `http://localhost:8080/api/products` works in browser

## 📱 Features Ready to Use

✅ User Registration & Login
✅ Light/Dark Mode
✅ Product Browse by Category
✅ Shopping Cart
✅ Order Placement
✅ Admin Panel (Product & Order Management)
✅ Order History
✅ User Dashboard

## 📚 API Documentation

### Public Endpoints
- `GET /api/health` - Health check
- `GET /api/products` - All products
- `GET /api/products?category=X` - Products by category
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Protected Endpoints
- `GET /api/cart/{userId}` - Get cart
- `POST /api/cart/{userId}` - Add to cart
- `GET /api/orders/user/{userId}` - User orders
- `POST /api/orders/{userId}` - Place order

### Admin Endpoints
- `POST /api/admin/products` - Add product
- `DELETE /api/admin/products/{id}` - Delete product
- `GET /api/admin/orders` - All orders
- `PUT /api/admin/orders/{id}/status` - Update order status
