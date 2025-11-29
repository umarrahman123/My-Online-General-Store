import React, { useState } from 'react';

const EditOrderPopup = ({ order, onClose, onOrderUpdated, isEditAndConfirm = false }) => {
  const [orderDetails, setOrderDetails] = useState({
    customerName: order.customerName,
    customerAddress: order.customerAddress,
    customerWhatsApp: order.customerWhatsApp,
    quantity: order.quantity || 1
  });

  const [showConfirm, setShowConfirm] = useState(false);

  const handleInputChange = (field, value) => {
    setOrderDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleQuantityChange = (change) => {
    const newQuantity = orderDetails.quantity + change;
    if (newQuantity >= 1) {
      setOrderDetails(prev => ({
        ...prev,
        quantity: newQuantity
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowConfirm(true);
  };

  const handleFinalSubmit = () => {
    const updatedOrder = {
      ...order,
      customerName: orderDetails.customerName,
      customerAddress: orderDetails.customerAddress,
      customerWhatsApp: orderDetails.customerWhatsApp,
      quantity: orderDetails.quantity,
      totalPrice: order.productPrice * orderDetails.quantity,
      // Agar Edit & Confirm hai toh status confirmed karo
      status: isEditAndConfirm ? 'confirmed' : order.status
    };

    onOrderUpdated(updatedOrder, isEditAndConfirm);
    setShowConfirm(false);
  };

  if (showConfirm) {
    return (
      <div className="popup-overlay">
        <div className="popup">
          <h2>{isEditAndConfirm ? '✅ Confirm Edited Order' : '✏️ Review Changes'}</h2>
          <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>
              {isEditAndConfirm ? 'Updated Order Summary:' : 'Order Changes:'}
            </h3>
            <p><strong>Product:</strong> {order.productName}</p>
            <p><strong>Quantity:</strong> {orderDetails.quantity}</p>
            <p><strong>Price per item:</strong> ₹{order.productPrice.toLocaleString()}</p>
            <p><strong>Total Price:</strong> ₹{(order.productPrice * orderDetails.quantity).toLocaleString()}</p>
            <p><strong>Name:</strong> {orderDetails.customerName}</p>
            <p><strong>Address:</strong> {orderDetails.customerAddress}</p>
            <p><strong>WhatsApp:</strong> {orderDetails.customerWhatsApp}</p>
            {isEditAndConfirm && (
              <div style={{ background: '#d4edda', padding: '10px', borderRadius: '5px', marginTop: '10px' }}>
                <strong>⚠️ Note:</strong> Order will be confirmed and stock will be updated automatically.
              </div>
            )}
          </div>
          <p style={{ color: '#666', marginBottom: '20px' }}>
            {isEditAndConfirm 
              ? 'Please review the updated order details before confirming.' 
              : 'Please review the changes before saving.'}
          </p>
          <div className="popup-buttons">
            <button 
              type="button" 
              onClick={handleFinalSubmit}
              style={{ background: isEditAndConfirm ? '#28a745' : '#007bff' }}
            >
              {isEditAndConfirm ? '✅ Confirm & Update Stock' : '💾 Save Changes'}
            </button>
            <button 
              type="button" 
              onClick={() => setShowConfirm(false)}
              style={{ background: '#ffc107', color: '#000' }}
            >
              ✏️ Edit Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="popup-overlay">
      <div className="popup">
        <h2>{isEditAndConfirm ? '✏️ Edit & Confirm Order' : '✏️ Edit Order'}</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px', padding: '10px', background: '#f8f9fa', borderRadius: '8px' }}>
            <strong>Product:</strong> {order.productName}<br/>
            <strong>Original Price:</strong> ₹{order.productPrice}
            {isEditAndConfirm && (
              <div style={{ background: '#fff3cd', padding: '8px', borderRadius: '5px', marginTop: '8px' }}>
                <strong>📝 Editing out-of-stock order:</strong> This will confirm the order and update stock.
              </div>
            )}
          </div>
          
          <input 
            type="text" 
            placeholder="Customer Name" 
            value={orderDetails.customerName}
            onChange={(e) => handleInputChange('customerName', e.target.value)}
            required 
          />
          <textarea 
            placeholder="Delivery Address" 
            value={orderDetails.customerAddress}
            onChange={(e) => handleInputChange('customerAddress', e.target.value)}
            required 
          />
          <input 
            type="tel" 
            placeholder="WhatsApp Number" 
            value={orderDetails.customerWhatsApp}
            onChange={(e) => handleInputChange('customerWhatsApp', e.target.value)}
            required 
          />
          
          {/* Quantity Selector */}
          <div style={{ margin: '15px 0' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
              Quantity:
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <button 
                type="button"
                onClick={() => handleQuantityChange(-1)}
                style={{
                  background: '#dc3545',
                  color: 'white',
                  border: 'none',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                -
              </button>
              <span style={{ fontSize: '18px', fontWeight: 'bold', minWidth: '30px', textAlign: 'center' }}>
                {orderDetails.quantity}
              </span>
              <button 
                type="button"
                onClick={() => handleQuantityChange(1)}
                style={{
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  width: '30px',
                  height: '30px',
                  borderRadius: '50%',
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                +
              </button>
            </div>
            <p style={{ marginTop: '10px', color: '#667eea', fontWeight: 'bold' }}>
              Total: ₹{(order.productPrice * orderDetails.quantity).toLocaleString()}
            </p>
          </div>
          
          <div className="popup-buttons">
            <button type="submit">
              {isEditAndConfirm ? '📝 Review & Confirm' : '📝 Review Changes'}
            </button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditOrderPopup;