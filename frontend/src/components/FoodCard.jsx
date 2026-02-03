import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop';

const FoodCard = ({ item }) => {
  const { addToCart, cartItems, updateQuantity, removeFromCart } = useCart();
  const [imgError, setImgError] = useState(false);

  // Check if item is already in cart
  const cartItem = cartItems.find(ci => ci._id === item._id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;

  // Generate random rating and delivery time for demo
  const rating = (3.5 + Math.random() * 1.5).toFixed(1);
  const deliveryTime = Math.floor(20 + Math.random() * 25);
  const discount = item.price > 200 ? Math.floor(10 + Math.random() * 15) : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(item);
  };

  const handleIncrease = (e) => {
    e.preventDefault();
    e.stopPropagation();
    updateQuantity(item._id, quantityInCart + 1);
  };

  const handleDecrease = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (quantityInCart <= 1) {
      removeFromCart(item._id);
    } else {
      updateQuantity(item._id, quantityInCart - 1);
    }
  };

  return (
    <Link to={`/food/${item._id}`} className="block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 group">
        {/* Image Section */}
        <div className="relative h-40 overflow-hidden">
          <img
            src={imgError ? FALLBACK_IMAGE : item.image}
            alt={item.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          
          {/* Discount Badge */}
          {discount > 0 && (
            <div className="absolute top-0 left-0 bg-blue-600 text-white px-2 py-1 text-xs font-bold">
              {discount}% OFF
            </div>
          )}
          
          {/* Delivery Time */}
          <div className="absolute bottom-2 left-2 bg-white rounded-md px-2 py-1 text-xs font-bold text-gray-800 shadow">
            {deliveryTime} mins
          </div>

          {/* Rating Badge */}
          <div className="absolute bottom-2 right-2 bg-green-600 text-white rounded-md px-2 py-1 text-xs font-bold flex items-center gap-1">
            ⭐ {rating}
          </div>

          {/* Out of Stock Overlay */}
          {!item.availability && (
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
              <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                Currently Unavailable
              </span>
            </div>
          )}
        </div>

        {/* Content Section */}
        <div className="p-3">
          {/* Restaurant & Category */}
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-500 truncate">{item.restaurant}</span>
            <span className="text-gray-300">•</span>
            <span className="text-xs text-gray-500">{item.category}</span>
          </div>

          {/* Name */}
          <h3 className="font-bold text-gray-900 text-sm line-clamp-1 group-hover:text-primary transition-colors">
            {item.name}
          </h3>

          {/* Description */}
          <p className="text-xs text-gray-400 line-clamp-1 mt-0.5">
            {item.description}
          </p>

          {/* Price & Add Button Row */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-gray-50">
            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">₹{item.price}</span>
              {discount > 0 && (
                <span className="text-xs text-gray-400 line-through">
                  ₹{Math.round(item.price * (1 + discount/100))}
                </span>
              )}
            </div>

            {/* Add/Quantity Button */}
            {item.availability && (
              <div onClick={(e) => e.preventDefault()}>
                {quantityInCart === 0 ? (
                  <button
                    onClick={handleAdd}
                    className="bg-white border-2 border-primary text-primary px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-primary hover:text-white transition-all active:scale-95"
                  >
                    ADD
                  </button>
                ) : (
                  <div className="flex items-center bg-primary rounded-lg overflow-hidden">
                    <button
                      onClick={handleDecrease}
                      className="w-8 h-8 flex items-center justify-center text-white font-bold hover:bg-primary-dark transition"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-white font-bold text-sm">
                      {quantityInCart}
                    </span>
                    <button
                      onClick={handleIncrease}
                      className="w-8 h-8 flex items-center justify-center text-white font-bold hover:bg-primary-dark transition"
                    >
                      +
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
};

export default FoodCard;
