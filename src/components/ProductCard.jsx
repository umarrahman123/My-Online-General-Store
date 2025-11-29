import React from 'react';

const ProductCard = ({ product, onAddToCart }) => {
  return (
    <div className="product-card">
      <div className="product-image">{product.image}</div>
      <h3>{product.name}</h3>
      <div className="product-price">₹{product.price.toLocaleString()}</div>
      <div className={`product-stock ${product.stock > 0 ? 'stock-available' : 'stock-out'}`}>
        {product.stock > 0 ? `✅ In Stock (${product.stock} available)` : '❌ Out of Stock'}
      </div>
      <button 
        className="add-to-cart-btn" 
        onClick={() => onAddToCart(product)}
        disabled={product.stock === 0}
      >
        {product.stock > 0 ? '🛒 Add to Cart' : 'Out of Stock'}
      </button>
    </div>
  );
};

export default ProductCard;