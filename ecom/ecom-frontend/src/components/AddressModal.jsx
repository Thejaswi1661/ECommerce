import React, { useState } from 'react';

export default function AddressModal({ onSubmit, onClose }) {
	const [address, setAddress] = useState('');

	const handleSubmit = () => {
		if (!address.trim()) {
			alert('Please enter your address.');
			return;
		}
		onSubmit(address);
	};

	return (
		<div className="modal-overlay">
			<div className="modal">
				<h2>Enter Your Address</h2>
				<textarea
					value={address}
					onChange={(e) => setAddress(e.target.value)}
					placeholder="Enter your delivery address"
				/>
				<div>
					<button onClick={handleSubmit}>Submit</button>
					<button onClick={onClose}>Cancel</button>
				</div>
			</div>
		</div>
	);
}
