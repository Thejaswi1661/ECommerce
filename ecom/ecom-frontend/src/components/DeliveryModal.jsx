import React from 'react';

export default function DeliveryModal({ deliveryDate, onClose }) {
	return (
		<div className="modal-overlay">
			<div className="modal">
				<h2>Order Confirmed!</h2>
				<p>Your order is expected to be delivered on:</p>
				<h3>{deliveryDate}</h3>
				<button onClick={onClose}>Close</button>
			</div>
		</div>
	);
}
