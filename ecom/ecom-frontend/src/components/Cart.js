import React, { useState } from 'react';
import api from '../api';

export default function Cart() {
  const [cartItems] = useState([
    { productId: 'prod1', price: 100, quantity: 2 },
    { productId: 'prod2', price: 200, quantity: 1 }
  ]);

  const [userAddress, setUserAddress] = useState({
    street: '123 Main St',
    city: 'Metropolis',
    pincode: '123456'
  });

  const userId = "696705739f67ede5a15894a6";

  const handlePlaceOrder = async () => {
    // Construct the payload
    const payload = {
      address: userAddress, // Include the address in the payload
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: item.price
      })),
      totalPrice: cartItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      ),
      status: "PLACED"
    };

    console.log("🟢 ORDER PAYLOAD:", payload);

    try {
      // Send the payload to the backend
      const response = await api.post(`/api/orders/${userId}`, payload);
      console.log("Order Success:", response.data);
      alert("Order placed successfully 🎉");
    } catch (error) {
      console.error("Order failed ❌", error.response?.data || error.message);
      alert(error.response?.data?.error || "Order failed");
    }
  };

  return (
    <div>
      <h2>Cart</h2>
      <div>
        <h3>Address</h3>
        <p>{userAddress.street}, {userAddress.city}, {userAddress.pincode}</p>
      </div>
      <button onClick={handlePlaceOrder}>
        Pay Order
      </button>
    </div>
  );
}
