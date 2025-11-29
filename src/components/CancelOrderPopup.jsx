import React, { useState } from 'react';

const CancelOrderPopup = ({ order, onClose, onCancelConfirm }) => {
  const [cancelReason, setCancelReason] = useState('Customer request');

  const handleCancel = () => {
    onCancelConfirm(order.id, cancelReason);
  };

  return (
    <div className="popup-overlay">
      <div className="popup">
        <h2>❌ Cancel Order</h2>
        
        <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Order Details:</h3>
          <p><strong>Product:</strong> {order.productName}</p>
          <p><strong>Quantity:</strong> {order.quantity}</p>
          <p><strong>Total Price:</strong> ₹{order.totalPrice}</p>
          <p><strong>Customer:</strong> {order.customerName}</p>
          <p><strong>WhatsApp:</strong> {order.customerWhatsApp}</p>
          
          <div style={{ 
            background: '#fff3cd', 
            padding: '10px', 
            borderRadius: '5px', 
            marginTop: '10px',
            border: '1px solid #ffeaa7'
          }}>
            <strong>⚠️ Important:</strong> {order.quantity} item(s) will be added back to stock.
          </div>
        </div>

        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>
            Cancellation Reason:
          </label>
          <select 
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              border: '2px solid #e1e5e9',
              borderRadius: '5px',
              fontSize: '14px'
            }}
          >
            <option value="Customer request">Customer request</option>
            <option value="Out of stock">Out of stock</option>
            <option value="Delivery issue">Delivery issue</option>
            <option value="Payment issue">Payment issue</option>
            <option value="Other reason">Other reason</option>
          </select>
        </div>

        <div className="popup-buttons">
          <button 
            type="button" 
            onClick={handleCancel}
            style={{ background: '#dc3545' }}
          >
            ✅ Confirm Cancellation
          </button>
          <button 
            type="button" 
            onClick={onClose}
            style={{ background: '#6c757d' }}
          >
            ✋ Keep Order
          </button>
        </div>
      </div>
    </div>
  );
};

export default CancelOrderPopup;