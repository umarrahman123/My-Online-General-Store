import React, { useState, useEffect } from 'react';
import ProductGrid from '../components/ProductGrid';
import OrderPopup from '../components/OrderPopup';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [showConfirmPopup, setShowConfirmPopup] = useState(false);
  const [showConfirmedPopup, setShowConfirmedPopup] = useState(false);
  const [showDeliveredPopup, setShowDeliveredPopup] = useState(false);
  const [showOutOfStockPopup, setShowOutOfStockPopup] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null);
  const [orderDetails, setOrderDetails] = useState({
    name: '',
    address: '',
    whatsapp: '',
    quantity: 1
  });

  useEffect(() => {
    const savedProducts = JSON.parse(localStorage.getItem('products')) || [
      { id: 1, name: 'Mobile Phone', price: 15000, image: '📱', stock: 5, category: 'Electronics' },
      { id: 2, name: 'Laptop', price: 45000, image: '💻', stock: 3, category: 'Electronics' },
      { id: 3, name: 'Headphones', price: 2000, image: '🎧', stock: 10, category: 'Electronics' },
      { id: 4, name: 'Smart Watch', price: 5000, image: '⌚', stock: 0, category: 'Electronics' },
      { id: 5, name: 'T-Shirt', price: 800, image: '👕', stock: 15, category: 'Fashion' },
      { id: 6, name: 'Football', price: 1200, image: '⚽', stock: 8, category: 'Sports' }
    ];
    setProducts(savedProducts);

    // Check for order updates
    checkOrderUpdates();
    
    // Check for updates every 5 seconds
    const interval = setInterval(checkOrderUpdates, 5000);
    return () => clearInterval(interval);
  }, []);

  const filteredProducts = products.filter(product => {
    if (!product || !product.name) return false;
    return (
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (product.category && product.category.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  const handleAddToCart = (product) => {
    setCurrentProduct(product);
    setOrderDetails({
      name: '',
      address: '',
      whatsapp: '',
      quantity: 1
    });
    setShowPopup(true);
  };

  const handleOrderSubmit = (e) => {
    e.preventDefault();
    setShowPopup(false);
    setShowConfirmPopup(true);
  };

  const handleFinalOrderSubmit = () => {
    // Create new order
    const newOrder = {
      id: Date.now(),
      customerName: orderDetails.name,
      customerAddress: orderDetails.address,
      customerWhatsApp: orderDetails.whatsapp,
      productName: currentProduct.name,
      productPrice: currentProduct.price,
      quantity: orderDetails.quantity,
      totalPrice: currentProduct.price * orderDetails.quantity,
      orderTime: new Date().toLocaleString(),
      status: 'pending',
      notifiedConfirmed: false,
      notifiedDelivered: false,
      notifiedOutOfStock: false
    };

    // Save order to localStorage
    const existingOrders = JSON.parse(localStorage.getItem('allOrders')) || [];
    const updatedOrders = [...existingOrders, newOrder];
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));

    // Pehla WhatsApp message customer ko
    const initialMessage = `🛍️ *NEW ORDER RECEIVED* 🛍️%0A%0A` +
      `Thank you for your order, ${orderDetails.name}!%0A%0A` +
      `*Order Details:*%0A` +
      `📦 Product: ${currentProduct.name}%0A` +
      `📊 Quantity: ${orderDetails.quantity}%0A` +
      `💰 Total: ₹${currentProduct.price * orderDetails.quantity}%0A` +
      `🏠 Address: ${orderDetails.address}%0A%0A` +
      `*We will check stock availability and confirm your order via WhatsApp shortly.*%0A%0A` +
      `Thank you for choosing us! 🙏`;

    window.open(`https://wa.me/${orderDetails.whatsapp}?text=${initialMessage}`, '_blank');

    // Admin ko message
    const adminMessage = `🛍️ *NEW ORDER* 🛍️%0A%0A` +
      `*Customer:* ${orderDetails.name}%0A` +
      `*WhatsApp:* ${orderDetails.whatsapp}%0A` +
      `*Address:* ${orderDetails.address}%0A` +
      `*Product:* ${currentProduct.name}%0A` +
      `*Quantity:* ${orderDetails.quantity}%0A` +
      `*Total:* ₹${currentProduct.price * orderDetails.quantity}%0A%0A` +
      `*Please check stock and confirm this order.*`;

    window.open(`https://wa.me/923463110796?text=${adminMessage}`, '_blank');

    // Show success message
    alert(`✅ Order submitted successfully! We will contact you via WhatsApp.`);

    // Reset everything
    setShowConfirmPopup(false);
    setCurrentProduct(null);
    setOrderDetails({
      name: '',
      address: '',
      whatsapp: '',
      quantity: 1
    });
  };

  const checkOrderUpdates = () => {
    const orders = JSON.parse(localStorage.getItem('allOrders')) || [];
    const currentWhatsApp = orderDetails.whatsapp;
    
    if (!currentWhatsApp) return;
    
    orders.forEach(order => {
      if (order.customerWhatsApp === currentWhatsApp) {
        if (order.status === 'confirmed' && !order.notifiedConfirmed) {
          setShowConfirmedPopup(true);
          order.notifiedConfirmed = true;
        }
        if (order.status === 'delivered' && !order.notifiedDelivered) {
          setShowDeliveredPopup(true);
          order.notifiedDelivered = true;
        }
        if (order.status === 'out-of-stock' && !order.notifiedOutOfStock) {
          setShowOutOfStockPopup(true);
          order.notifiedOutOfStock = true;
        }
      }
    });
    
    localStorage.setItem('allOrders', JSON.stringify(orders));
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to MyShop</h1>
        <p>Discover amazing products at great prices. Shop with confidence and get the best deals!</p>
      </section>

      {/* Search Bar */}
      <div className="app">
        <input 
          type="text" 
          className="search-box" 
          placeholder="🔍 Search products..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Products Section */}
      <div className="app">
        <div className="products-section">
          <h2 className="section-title">🌟 All Products</h2>
          <ProductGrid 
            products={filteredProducts} 
            onAddToCart={handleAddToCart}
          />
        </div>
      </div>

      {/* Order Form Popup */}
      {showPopup && currentProduct && (
        <OrderPopup
          product={currentProduct}
          orderDetails={orderDetails}
          setOrderDetails={setOrderDetails}
          onSubmit={handleOrderSubmit}
          onClose={() => setShowPopup(false)}
        />
      )}

      {/* Order Confirmation Popup */}
      {showConfirmPopup && currentProduct && (
        <div className="popup-overlay">
          <div className="popup">
            <h2>✅ Confirm Your Order</h2>
            <div style={{ background: '#f8f9fa', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#333' }}>Order Summary:</h3>
              <p><strong>Product:</strong> {currentProduct.name}</p>
              <p><strong>Quantity:</strong> {orderDetails.quantity}</p>
              <p><strong>Price per item:</strong> ₹{currentProduct.price.toLocaleString()}</p>
              <p><strong>Total Price:</strong> ₹{(currentProduct.price * orderDetails.quantity).toLocaleString()}</p>
              <p><strong>Name:</strong> {orderDetails.name}</p>
              <p><strong>Address:</strong> {orderDetails.address}</p>
              <p><strong>WhatsApp:</strong> {orderDetails.whatsapp}</p>
            </div>
            <p style={{ color: '#666', marginBottom: '20px' }}>Please review your order details before confirming.</p>
            <div className="popup-buttons">
              <button 
                type="button" 
                onClick={handleFinalOrderSubmit}
                style={{ background: '#28a745' }}
              >
                ✅ Confirm Order
              </button>
              <button 
                type="button" 
                onClick={() => {
                  setShowConfirmPopup(false);
                  setShowPopup(true);
                }}
                style={{ background: '#ffc107', color: '#000' }}
              >
                ✏️ Edit Details
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Confirmed Popup */}
      {showConfirmedPopup && (
        <div className="popup-overlay">
          <div className="popup success">
            <h2>✅ Order Confirmed!</h2>
            <p>Your order has been confirmed!</p>
            <p>We will deliver it soon. Thank you! 👍</p>
            <button onClick={() => setShowConfirmedPopup(false)}>OK</button>
          </div>
        </div>
      )}

      {/* Order Delivered Popup */}
      {showDeliveredPopup && (
        <div className="popup-overlay">
          <div className="popup success">
            <h2>🚚 Order Delivered!</h2>
            <p>Your order has been delivered successfully!</p>
            <p>Thank you for shopping with us! 💝</p>
            <button onClick={() => setShowDeliveredPopup(false)}>OK</button>
          </div>
        </div>
      )}

      {/* Out of Stock Popup */}
      {showOutOfStockPopup && (
        <div className="popup-overlay">
          <div className="popup error">
            <h2>❌ Out of Stock</h2>
            <p>We're sorry! Your ordered item is currently out of stock.</p>
            <p>We will arrange it for you soon and contact you. Thank you for your patience! 🙏</p>
            <button onClick={() => setShowOutOfStockPopup(false)}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;