import React from 'react';

const Header = ({ currentPage, setCurrentPage, isAdminLoggedIn }) => {
  return (
    <nav className="navbar">
      <div className="nav-container">
        <div className="logo">🛍️ MyShop</div>
        <div className="nav-links">
          <button 
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => setCurrentPage('home')}
          >
            🏠 Home
          </button>
          <button 
            className={`nav-link admin-link ${currentPage === 'admin' ? 'active' : ''}`}
            onClick={() => setCurrentPage('admin')}
          >
            👨‍💼 {isAdminLoggedIn ? 'Dashboard' : 'Admin'}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Header;