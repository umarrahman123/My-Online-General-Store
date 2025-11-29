import React, { useState, useEffect } from 'react';
import EditOrderPopup from './EditOrderPopup';
import CancelOrderPopup from './CancelOrderPopup';

const AdminDashboard = ({ products, orders, onLogout }) => {
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [allOrders, setAllOrders] = useState(orders);
  const [allProducts, setAllProducts] = useState(products);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [showEditOrder, setShowEditOrder] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [currentEditOrder, setCurrentEditOrder] = useState(null);

  useEffect(() => {
    setAllOrders(orders);
    setAllProducts(products);
    const savedCategories = JSON.parse(localStorage.getItem('categories')) || [
      'Electronics', 'Fashion', 'Home & Kitchen', 'Sports', 'Books'
    ];
    setCategories(savedCategories);
  }, [orders, products]);

  // Filter orders based on search and filter
  const filteredOrders = allOrders.filter(order => {
    if (!order) return false;
    
    const matchesSearch = searchQuery ? (
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.productName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerWhatsApp?.includes(searchQuery)
    ) : true;

    const matchesFilter = currentFilter === 'all' || order.status === currentFilter;
    
    return matchesSearch && matchesFilter;
  });

  const stats = {
    totalProducts: allProducts.length,
    totalOrders: allOrders.length,
    pendingOrders: allOrders.filter(o => o.status === 'pending').length,
    confirmedOrders: allOrders.filter(o => o.status === 'confirmed').length,
    deliveredOrders: allOrders.filter(o => o.status === 'delivered').length,
    outOfStockOrders: allOrders.filter(o => o.status === 'out-of-stock').length,
    lowStockProducts: allProducts.filter(p => p.stock > 0 && p.stock <= 3).length,
    outOfStockProducts: allProducts.filter(p => p.stock === 0).length
  };

  const handleConfirmOrder = (orderId) => {
    const updatedOrders = allOrders.map(order => {
      if (order.id === orderId) {
        const product = allProducts.find(p => p.name === order.productName);
        if (product && product.stock >= order.quantity) {
          // Update product stock
          product.stock -= order.quantity;
          localStorage.setItem('products', JSON.stringify(allProducts));
          
          // Send WhatsApp confirmation to customer
          const confirmMessage = `✅ *Order Confirmed!* ✅%0A%0A` +
            `Dear ${order.customerName},%0A%0A` +
            `Your order for *${order.productName}* (Qty: ${order.quantity}) has been *confirmed*!%0A` +
            `Total Amount: *₹${order.totalPrice}*%0A%0A` +
            `We will deliver it soon to your address:%0A${order.customerAddress}%0A%0A` +
            `Thank you for shopping with us! 👍`;
          window.open(`https://wa.me/${order.customerWhatsApp}?text=${confirmMessage}`, '_blank');
          
          return { 
            ...order, 
            status: 'confirmed',
            notifiedConfirmed: true 
          };
        } else {
          alert('Not enough stock available!');
          return order;
        }
      }
      return order;
    });
    
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
  };

  const handleMarkOutOfStock = (orderId) => {
    const updatedOrders = allOrders.map(order => {
      if (order.id === orderId) {
        // Send WhatsApp message to customer
        const sorryMessage = `❌ *Out of Stock Notification* ❌%0A%0A` +
          `Dear ${order.customerName},%0A%0A` +
          `We're sorry! *${order.productName}* is currently *out of stock*.%0A%0A` +
          `We will arrange it for you soon and contact you. Thank you for your patience! 🙏%0A%0A` +
          `We'll notify you as soon as it's available again.`;
        window.open(`https://wa.me/${order.customerWhatsApp}?text=${sorryMessage}`, '_blank');
        
        return { 
          ...order, 
          status: 'out-of-stock',
          notifiedOutOfStock: true 
        };
      }
      return order;
    });
    
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
  };

  const handleDeliverOrder = (orderId) => {
    const updatedOrders = allOrders.map(order => {
      if (order.id === orderId) {
        // Send WhatsApp delivery confirmation
        const deliverMessage = `🚚 *Order Delivered!* 🚚%0A%0A` +
          `Dear ${order.customerName},%0A%0A` +
          `Your order for *${order.productName}* has been *delivered successfully*!%0A%0A` +
          `We hope you enjoy your purchase! 😊%0A%0A` +
          `Thank you for shopping with us! 💝%0A` +
          `Please rate your shopping experience.`;
        window.open(`https://wa.me/${order.customerWhatsApp}?text=${deliverMessage}`, '_blank');
        
        return { 
          ...order, 
          status: 'delivered',
          notifiedDelivered: true 
        };
      }
      return order;
    });
    
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
  };

  const handleDeleteOrder = (orderId) => {
    if (window.confirm('Are you sure you want to delete this order? This action cannot be undone.')) {
      const updatedOrders = allOrders.filter(order => order.id !== orderId);
      setAllOrders(updatedOrders);
      localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
      alert('Order deleted successfully!');
    }
  };

  // Cancel Order with Stock Restoration
  const handleCancelOrder = (orderId) => {
    const orderToCancel = allOrders.find(order => order.id === orderId);
    setCurrentEditOrder(orderToCancel);
    setShowCancelConfirm(true);
  };

  // Cancel Confirmation Handler
  const handleCancelConfirm = (orderId, reason = 'Customer request') => {
    const orderToCancel = allOrders.find(order => order.id === orderId);
    
    if (orderToCancel) {
      // Stock wapis add karo
      const product = allProducts.find(p => p.name === orderToCancel.productName);
      if (product) {
        product.stock += orderToCancel.quantity;
        localStorage.setItem('products', JSON.stringify(allProducts));
      }

      // WhatsApp cancellation message
      const cancelMessage = `❌ *Order Cancelled* ❌%0A%0A` +
        `Dear ${orderToCancel.customerName},%0A%0A` +
        `Your order has been *cancelled*.%0A` +
        `*Order Details:*%0A` +
        `📦 Product: ${orderToCancel.productName}%0A` +
        `📊 Quantity: ${orderToCancel.quantity}%0A` +
        `💰 Amount: ₹${orderToCancel.totalPrice}%0A` +
        `📝 Reason: ${reason}%0A%0A` +
        `*${orderToCancel.quantity} item(s) have been added back to stock.*%0A%0A` +
        `We apologize for any inconvenience. 🙏`;
      window.open(`https://wa.me/${orderToCancel.customerWhatsApp}?text=${cancelMessage}`, '_blank');

      // Order delete karo
      const updatedOrders = allOrders.filter(order => order.id !== orderId);
      setAllOrders(updatedOrders);
      localStorage.setItem('allOrders', JSON.stringify(updatedOrders));

      setShowCancelConfirm(false);
      setCurrentEditOrder(null);
      
      alert(`✅ Order cancelled successfully! ${orderToCancel.quantity} item(s) restored to stock.`);
    }
  };

  const handleEditOrder = (order) => {
    setCurrentEditOrder(order);
    setShowEditOrder(true);
  };

  const handleEditAndConfirm = (order) => {
    setCurrentEditOrder(order);
    setShowEditOrder(true);
  };

  // Updated Edit Order Submit Handler
  const handleEditOrderSubmit = (updatedOrder, isEditAndConfirm = false) => {
    let finalOrder = updatedOrder;
    
    if (isEditAndConfirm) {
      // Stock update karo
      const product = allProducts.find(p => p.name === updatedOrder.productName);
      if (product && product.stock >= updatedOrder.quantity) {
        product.stock -= updatedOrder.quantity;
        localStorage.setItem('products', JSON.stringify(allProducts));
        
        // WhatsApp confirmation bhejo
        const confirmMessage = `✅ *Order Confirmed After Edit!* ✅%0A%0A` +
          `Dear ${updatedOrder.customerName},%0A%0A` +
          `Your updated order for *${updatedOrder.productName}* (Qty: ${updatedOrder.quantity}) has been *confirmed*!%0A` +
          `New Total Amount: *₹${updatedOrder.totalPrice}*%0A%0A` +
          `We will deliver it soon to your address:%0A${updatedOrder.customerAddress}%0A%0A` +
          `Thank you for shopping with us! 👍`;
        window.open(`https://wa.me/${updatedOrder.customerWhatsApp}?text=${confirmMessage}`, '_blank');
        
        finalOrder = {
          ...updatedOrder,
          status: 'confirmed',
          notifiedConfirmed: true
        };
      } else {
        alert('Not enough stock available!');
        return;
      }
    }

    const updatedOrders = allOrders.map(order => 
      order.id === finalOrder.id ? finalOrder : order
    );
    
    setAllOrders(updatedOrders);
    localStorage.setItem('allOrders', JSON.stringify(updatedOrders));
    setShowEditOrder(false);
    setCurrentEditOrder(null);
    
    if (isEditAndConfirm) {
      alert('Order edited and confirmed successfully! Stock updated.');
    } else {
      alert('Order updated successfully!');
    }
  };

  const exportData = () => {
    const data = {
      products: allProducts,
      categories: categories,
      orders: allOrders,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `myshop-data-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    alert('Data exported successfully!');
  };

  return (
    <div className="app">
      <div className="admin-dashboard">
        <div className="dashboard-header">
          <h1 className="dashboard-title">📊 Admin Dashboard</h1>
          <div className="admin-page-links">
            <button className={`admin-nav-link ${currentTab === 'dashboard' ? 'active' : ''}`}
              onClick={() => setCurrentTab('dashboard')}>📊 Dashboard</button>
            <button className={`admin-nav-link ${currentTab === 'inventory' ? 'active' : ''}`}
              onClick={() => setCurrentTab('inventory')}>📦 Inventory</button>
            <button className="nav-link" onClick={onLogout}>🚪 Logout</button>
          </div>
        </div>

        {/* Search Bar */}
        <input 
          type="text" 
          className="search-box" 
          placeholder="🔍 Search orders..." 
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        {/* Stats */}
        <div className="stats-container">
          <div className="stat-card">
            <div className="stat-number stat-total">{stats.totalOrders}</div>
            <div className="stat-label">Total Orders</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-number stat-pending">{stats.pendingOrders}</div>
            <div className="stat-label">Pending Orders</div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-number stat-confirmed">{stats.confirmedOrders}</div>
            <div className="stat-label">Confirmed Orders</div>
          </div>
          <div className="stat-card delivered">
            <div className="stat-number stat-delivered">{stats.deliveredOrders}</div>
            <div className="stat-label">Delivered Orders</div>
          </div>
          <div className="stat-card out-of-stock">
            <div className="stat-number stat-out-of-stock">{stats.outOfStockOrders}</div>
            <div className="stat-label">Out of Stock</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <button className="action-btn" style={{background: '#28a745'}} 
            onClick={() => setShowAddProduct(true)}>➕ Add Product</button>
          <button className="action-btn" style={{background: '#17a2b8'}} 
            onClick={exportData}>📤 Export Data</button>
        </div>

        {currentTab === 'dashboard' && (
          <div className="orders-section">
            <h2 className="section-title">📋 Order Management</h2>
            
            {/* Order Filters */}
            <div className="order-filters">
              <button className={`filter-btn ${currentFilter === 'all' ? 'active' : ''}`}
                onClick={() => setCurrentFilter('all')}>All Orders</button>
              <button className={`filter-btn ${currentFilter === 'pending' ? 'active' : ''}`}
                onClick={() => setCurrentFilter('pending')}>⏳ Pending</button>
              <button className={`filter-btn ${currentFilter === 'confirmed' ? 'active' : ''}`}
                onClick={() => setCurrentFilter('confirmed')}>✅ Confirmed</button>
              <button className={`filter-btn ${currentFilter === 'delivered' ? 'active' : ''}`}
                onClick={() => setCurrentFilter('delivered')}>🚚 Delivered</button>
              <button className={`filter-btn ${currentFilter === 'out-of-stock' ? 'active' : ''}`}
                onClick={() => setCurrentFilter('out-of-stock')}>❌ Out of Stock</button>
            </div>
            
            <div className="orders-list">
              {filteredOrders.map(order => (
                <div key={order.id} className={`order-item ${order.status}`}>
                  <div className="order-header">
                    <div className="order-product">
                      {order.productName} {order.quantity > 1 && `(Qty: ${order.quantity})`}
                    </div>
                    <div className={`order-status status-${order.status}`}>
                      {order.status === 'pending' ? '⏳ Pending' : 
                       order.status === 'confirmed' ? '✅ Confirmed' :
                       order.status === 'delivered' ? '🚚 Delivered' :
                       '❌ Out of Stock'}
                    </div>
                  </div>
                  <div className="order-details">
                    <div><strong>👤 Customer:</strong> {order.customerName}</div>
                    <div><strong>📞 WhatsApp:</strong> {order.customerWhatsApp}</div>
                    <div><strong>🏠 Address:</strong> {order.customerAddress}</div>
                    <div><strong>💰 Total:</strong> ₹{order.totalPrice}</div>
                    <div><strong>🕒 Time:</strong> {order.orderTime}</div>
                  </div>
                  <div className="order-actions">
                    {order.status === 'pending' && (
                      <>
                        <button className="action-btn confirm-btn" 
                          onClick={() => handleConfirmOrder(order.id)}>✅ Confirm</button>
                        <button className="action-btn sorry-btn" 
                          onClick={() => handleMarkOutOfStock(order.id)}>❌ Out of Stock</button>
                        <button className="action-btn edit-btn" 
                          onClick={() => handleEditOrder(order)}>✏️ Edit</button>
                        <button className="action-btn" style={{background: '#dc3545'}} 
                          onClick={() => handleCancelOrder(order.id)}>🗑️ Cancel Order</button>
                      </>
                    )}
                    {order.status === 'confirmed' && (
                      <>
                        <button className="action-btn deliver-btn" 
                          onClick={() => handleDeliverOrder(order.id)}>🚚 Deliver</button>
                        <button className="action-btn edit-btn" 
                          onClick={() => handleEditOrder(order)}>✏️ Edit</button>
                        <button className="action-btn" style={{background: '#dc3545'}} 
                          onClick={() => handleCancelOrder(order.id)}>🗑️ Cancel Order</button>
                      </>
                    )}
                    {order.status === 'out-of-stock' && (
                      <>
                        <button className="action-btn edit-btn" 
                          onClick={() => handleEditAndConfirm(order)}>✏️ Edit & Confirm</button>
                        <button className="action-btn" style={{background: '#dc3545'}} 
                          onClick={() => handleCancelOrder(order.id)}>🗑️ Cancel Order</button>
                      </>
                    )}
                    {order.status === 'delivered' && (
                      <button className="action-btn" style={{background: '#6c757d'}} 
                        onClick={() => handleDeleteOrder(order.id)}>🗑️ Delete</button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentTab === 'inventory' && (
          <div className="inventory-section">
            <h2 className="section-title">📦 Inventory Management - Coming Soon</h2>
            <p>Inventory management feature will be added soon.</p>
          </div>
        )}

        {/* Edit Order Popup */}
        {showEditOrder && currentEditOrder && (
          <EditOrderPopup 
            order={currentEditOrder}
            onClose={() => {
              setShowEditOrder(false);
              setCurrentEditOrder(null);
            }}
            onOrderUpdated={handleEditOrderSubmit}
            isEditAndConfirm={currentEditOrder?.status === 'out-of-stock'}
          />
        )}

        {/* Cancel Order Confirmation Popup */}
        {showCancelConfirm && currentEditOrder && (
          <CancelOrderPopup 
            order={currentEditOrder}
            onClose={() => {
              setShowCancelConfirm(false);
              setCurrentEditOrder(null);
            }}
            onCancelConfirm={handleCancelConfirm}
          />
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;