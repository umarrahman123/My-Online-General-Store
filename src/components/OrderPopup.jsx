import React, { useState } from 'react';

const OrderPopup = ({ product, orderDetails, setOrderDetails, onSubmit, onClose }) => {
  const [whatsappError, setWhatsappError] = useState('');

  const handleInputChange = (field, value) => {
    setOrderDetails(prev => ({
      ...prev,
      [field]: value
    }));

    // WhatsApp number validation
    if (field === 'whatsapp') {
      validateWhatsAppNumber(value);
    }
  };

  const validateWhatsAppNumber = (number) => {
    if (!number) {
      setWhatsappError('');
      return;
    }

    // Remove any spaces or special characters
    const cleanNumber = number.replace(/\D/g, '');
    
    // Check if number starts with country code
    if (cleanNumber.startsWith('92') && cleanNumber.length >= 12) {
      setWhatsappError('');
      return true;
    }
    
    // Check if number starts with 0 (without country code)
    if (cleanNumber.startsWith('0') && cleanNumber.length >= 10) {
      setWhatsappError('❌ WhatsApp number must start with country code "+92" instead of "0"');
      return false;
    }
    
    // Check if number is too short
    if (cleanNumber.length < 12) {
      setWhatsappError('❌ Please enter complete WhatsApp number with country code');
      return false;
    }
    
    // Check if number doesn't start with country code
    if (!cleanNumber.startsWith('92')) {
      setWhatsappError('❌ Please use Pakistan country code "+92" at the beginning');
      return false;
    }

    setWhatsappError('');
    return true;
  };

  const handleQuantityChange = (change) => {
    const newQuantity = orderDetails.quantity + change;
    if (newQuantity >= 1 && newQuantity <= product.stock) {
      setOrderDetails(prev => ({
        ...prev,
        quantity: newQuantity
      }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Final validation before submission
    if (!validateWhatsAppNumber(orderDetails.whatsapp)) {
      alert('❌ Please correct the WhatsApp number before proceeding');
      return;
    }

    onSubmit(e);
  };

  const formatWhatsAppNumber = (number) => {
    // Auto-format the number as user types
    const cleanNumber = number.replace(/\D/g, '');
    
    if (cleanNumber.startsWith('0')) {
      // Convert 03xx to +923xx
      return '+92' + cleanNumber.substring(1);
    }
    
    if (cleanNumber.startsWith('92') && !number.startsWith('+92')) {
      // Add + if missing
      return '+' + cleanNumber;
    }
    
    return number;
  };

  return (
    <div className="popup-overlay">
      <div className="popup">
        <h2>Order {product.name}</h2>
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            placeholder="Your Full Name" 
            value={orderDetails.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            required 
          />
          <textarea 
            placeholder="Complete Delivery Address" 
            value={orderDetails.address}
            onChange={(e) => handleInputChange('address', e.target.value)}
            required 
          />
          
          {/* WhatsApp Input with Validation */}
          <div style={{ marginBottom: '10px' }}>
            <input 
              type="tel" 
              placeholder="WhatsApp Number with +92 (e.g., +923001234567)" 
              value={orderDetails.whatsapp}
              onChange={(e) => {
                const formattedNumber = formatWhatsAppNumber(e.target.value);
                handleInputChange('whatsapp', formattedNumber);
              }}
              style={{
                border: whatsappError ? '2px solid #dc3545' : '2px solid #e1e5e9',
                width: '100%',
                padding: '15px',
                borderRadius: '10px',
                fontSize: '16px'
              }}
              required 
            />
            {whatsappError && (
              <div style={{
                color: '#dc3545',
                fontSize: '14px',
                marginTop: '5px',
                padding: '8px',
                background: '#f8d7da',
                borderRadius: '5px',
                border: '1px solid #f5c6cb'
              }}>
                {whatsappError}
              </div>
            )}
            <div style={{
              fontSize: '12px',
              color: '#666',
              marginTop: '5px',
              padding: '5px'
            }}>
              ✅ Format: <strong>+923001234567</strong> (Pakistan)
            </div>
          </div>
          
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
              <span style={{ color: '#666', fontSize: '14px' }}>
                (Max: {product.stock})
              </span>
            </div>
            <p style={{ marginTop: '10px', color: '#667eea', fontWeight: 'bold' }}>
              Total: ₹{(product.price * orderDetails.quantity).toLocaleString()}
            </p>
          </div>
          
          <div className="popup-buttons">
            <button 
              type="submit"
              disabled={!!whatsappError}
              style={{
                background: whatsappError ? '#6c757d' : '#28a745',
                cursor: whatsappError ? 'not-allowed' : 'pointer'
              }}
            >
              {whatsappError ? '❌ Correct WhatsApp Number' : '📝 Review Order'}
            </button>
            <button type="button" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OrderPopup;