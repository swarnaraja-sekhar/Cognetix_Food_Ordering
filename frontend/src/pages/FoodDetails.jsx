import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import { useCart } from '../context/CartContext';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop';

const FoodDetails = () => {
  const { id } = useParams();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [similarItems, setSimilarItems] = useState([]);
  const [addedItems, setAddedItems] = useState({});
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchItem = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/menu/${id}`);
        setItem(response.data.data);
        
        // Fetch all menu items for similar items
        const allItemsResponse = await api.get('/menu');
        const allItems = allItemsResponse.data.data;
        
        // Filter similar items (same category or restaurant, excluding current item)
        const currentItem = response.data.data;
        const similar = allItems.filter(
          i => i._id !== id && 
          (i.category === currentItem.category || i.restaurant === currentItem.restaurant)
        ).slice(0, 6);
        
        setSimilarItems(similar);
      } catch (err) {
        setError('Failed to load food details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
    setQuantity(1);
    setAddedToCart(false);
    setImgError(false);
  }, [id]);

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(item);
    }
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleAddSimilarItem = (similarItem) => {
    addToCart(similarItem);
    setAddedItems(prev => ({ ...prev, [similarItem._id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [similarItem._id]: false }));
    }, 1500);
  };

  const increaseQty = () => setQuantity(prev => Math.min(prev + 1, 10));
  const decreaseQty = () => setQuantity(prev => Math.max(prev - 1, 1));

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50">
          <div className="container max-w-4xl py-6">
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
              <div className="h-80 bg-gray-200"></div>
              <div className="p-6 space-y-4">
                <div className="h-8 bg-gray-200 rounded w-2/3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                <div className="h-20 bg-gray-200 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !item) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-12">
          <div className="container text-center">
            <div className="bg-white rounded-2xl shadow-sm p-12 max-w-md mx-auto">
              <span className="text-6xl mb-6 block">😕</span>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{error || 'Food item not found'}</h2>
              <button
                onClick={() => navigate('/menu')}
                className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition"
              >
                Back to Menu
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const totalPrice = item.price * quantity;

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pb-24">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="container py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-600 hover:text-primary font-semibold transition"
            >
              <span>←</span> Back
            </button>
          </div>
        </div>

        <div className="container max-w-6xl py-6">
          {/* Main Content - Split Layout */}
          <div className="grid lg:grid-cols-2 gap-8">
            {/* LEFT SIDE - Item Details */}
            <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
              {/* Image Section */}
              <div className="relative h-72 md:h-80">
                <img
                  src={imgError ? FALLBACK_IMAGE : item.image}
                  alt={item.name}
                  className="w-full h-full object-cover"
                  onError={() => setImgError(true)}
                />
                
                {/* Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                  {item.availability ? (
                    <span className="bg-green-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold shadow-lg">
                      ✓ Available
                    </span>
                  ) : (
                    <span className="bg-red-500 text-white px-3 py-1.5 rounded-lg text-sm font-semibold shadow-lg">
                      Out of Stock
                    </span>
                  )}
                </div>
                
                {/* Category Badge */}
                <div className="absolute top-4 right-4">
                  <span className="bg-white/90 backdrop-blur text-gray-800 px-3 py-1.5 rounded-lg text-sm font-semibold shadow-lg">
                    {item.category}
                  </span>
                </div>
              </div>

              {/* Item Details Content */}
              <div className="p-6">
                {/* Restaurant */}
                <p className="text-primary text-sm font-bold uppercase tracking-wide mb-2">
                  🏪 {item.restaurant}
                </p>

                {/* Name */}
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
                  {item.name}
                </h1>

                {/* Rating & Delivery */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded">
                    <span className="font-bold text-sm">4.2</span>
                    <span className="text-xs">★</span>
                  </div>
                  <span className="text-gray-400 text-sm">•</span>
                  <span className="text-gray-600 text-sm">30-35 mins</span>
                  <span className="text-gray-400 text-sm">•</span>
                  <span className="text-gray-600 text-sm">Free Delivery</span>
                </div>

                {/* Description */}
                <div className="border-t border-gray-100 pt-4">
                  <h3 className="font-semibold text-gray-800 mb-2">About this dish</h3>
                  <p className="text-gray-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                {/* Additional Info */}
                <div className="mt-6 grid grid-cols-3 gap-4 text-center">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <span className="text-2xl">🔥</span>
                    <p className="text-xs text-gray-600 mt-1">Bestseller</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <span className="text-2xl">⚡</span>
                    <p className="text-xs text-gray-600 mt-1">Fast Prep</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <span className="text-2xl">🌿</span>
                    <p className="text-xs text-gray-600 mt-1">Fresh</p>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT SIDE - Add to Cart / Quantity Controls */}
            <div className="lg:sticky lg:top-6 h-fit">
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-primary to-secondary p-4 text-white">
                  <h2 className="text-xl font-bold">Order Now</h2>
                  <p className="text-sm opacity-90">Add items to your cart</p>
                </div>

                {item.availability ? (
                  <div className="p-6">
                    {/* Price Display */}
                    <div className="text-center mb-6">
                      <p className="text-gray-500 text-sm">Price per item</p>
                      <p className="text-4xl font-bold text-primary">₹{item.price}</p>
                    </div>

                    {/* Quantity Selector */}
                    <div className="bg-gray-50 rounded-2xl p-6 mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-gray-700 font-semibold">Select Quantity</span>
                        <span className="text-gray-400 text-xs">Max 10</span>
                      </div>
                      
                      <div className="flex items-center justify-center gap-4">
                        <button
                          onClick={decreaseQty}
                          disabled={quantity <= 1}
                          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold transition shadow-md ${
                            quantity <= 1
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white'
                          }`}
                        >
                          −
                        </button>
                        
                        <div className="text-center px-6">
                          <span className="text-5xl font-bold text-gray-800">{quantity}</span>
                          <p className="text-gray-400 text-sm mt-1">items</p>
                        </div>
                        
                        <button
                          onClick={increaseQty}
                          disabled={quantity >= 10}
                          className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl font-bold transition shadow-md ${
                            quantity >= 10
                              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                              : 'bg-white text-primary border-2 border-primary hover:bg-primary hover:text-white'
                          }`}
                        >
                          +
                        </button>
                      </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className="border-t border-gray-100 pt-4 mb-6">
                      <div className="space-y-3">
                        <div className="flex justify-between text-gray-600">
                          <span>Item Total</span>
                          <span>₹{item.price} × {quantity}</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                          <span>Delivery Fee</span>
                          <span className="text-green-600 font-semibold">FREE</span>
                        </div>
                        <div className="border-t border-dashed border-gray-200 pt-3 flex justify-between">
                          <span className="text-lg font-bold text-gray-800">To Pay</span>
                          <span className="text-2xl font-bold text-primary">₹{totalPrice.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={handleAddToCart}
                      className={`w-full py-4 rounded-xl font-bold text-lg transition-all transform ${
                        addedToCart
                          ? 'bg-green-500 text-white scale-105'
                          : 'bg-primary text-white hover:bg-primary-dark hover:shadow-lg active:scale-95'
                      }`}
                    >
                      {addedToCart ? (
                        <span className="flex items-center justify-center gap-2">
                          ✓ Added to Cart!
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          🛒 Add to Cart — ₹{totalPrice.toFixed(2)}
                        </span>
                      )}
                    </button>

                    {/* Go to Cart Button */}
                    {cartItems.length > 0 && (
                      <button
                        onClick={() => navigate('/cart')}
                        className="w-full mt-3 py-3 rounded-xl font-semibold text-primary border-2 border-primary hover:bg-primary hover:text-white transition flex items-center justify-center gap-2"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M3 1a1 1 0 000 2h1.22l.305 1.222a.997.997 0 00.01.042l1.358 5.43-.893.892C3.74 11.846 4.632 14 6.414 14H15a1 1 0 000-2H6.414l1-1H14a1 1 0 00.894-.553l3-6A1 1 0 0017 3H6.28l-.31-1.243A1 1 0 005 1H3zM16 16.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM6.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" />
                        </svg>
                        View Cart ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items)
                      </button>
                    )}

                    {/* Quick Add Info */}
                    <div className="mt-4 flex items-center justify-center gap-2 text-gray-400 text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <span>Estimated delivery: 30-35 mins</span>
                    </div>
                  </div>
                ) : (
                  <div className="p-6">
                    <div className="bg-red-50 rounded-2xl p-8 text-center">
                      <span className="text-6xl mb-4 block">😔</span>
                      <h3 className="text-xl font-bold text-red-600 mb-2">Currently Unavailable</h3>
                      <p className="text-gray-600">This item is out of stock. Please check back later or try similar items.</p>
                      <button
                        onClick={() => navigate('/menu')}
                        className="mt-4 bg-primary text-white px-6 py-2 rounded-xl font-semibold hover:bg-primary-dark transition"
                      >
                        Browse Menu
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Offer Banner */}
              <div className="mt-4 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-4 text-white flex items-center gap-3">
                <span className="text-2xl">🎉</span>
                <div>
                  <p className="font-bold">Free Delivery on orders above ₹199</p>
                  <p className="text-sm opacity-90">Use code: FREEDEL</p>
                </div>
              </div>
            </div>
          </div>

          {/* Similar Items Section */}
          {similarItems.length > 0 && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-800">
                  🍽️ You might also like
                </h2>
                <Link to="/menu" className="text-primary font-semibold hover:underline text-sm">
                  View All →
                </Link>
              </div>
              
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {similarItems.map((similarItem) => (
                  <div 
                    key={similarItem._id}
                    className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition group"
                  >
                    {/* Image */}
                    <Link to={`/food/${similarItem._id}`} className="block relative h-32 overflow-hidden">
                      <img
                        src={similarItem.image || FALLBACK_IMAGE}
                        alt={similarItem.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                      />
                      <div className="absolute top-2 right-2 bg-primary text-white px-2 py-1 rounded-lg text-xs font-bold">
                        ₹{similarItem.price}
                      </div>
                      {!similarItem.availability && (
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                          <span className="text-white text-xs font-semibold">Out of Stock</span>
                        </div>
                      )}
                    </Link>
                    
                    {/* Content */}
                    <div className="p-3">
                      <p className="text-xs text-primary font-semibold truncate mb-1">
                        {similarItem.restaurant}
                      </p>
                      <Link to={`/food/${similarItem._id}`}>
                        <h3 className="font-bold text-gray-800 text-sm line-clamp-1 hover:text-primary transition">
                          {similarItem.name}
                        </h3>
                      </Link>
                      <p className="text-gray-500 text-xs line-clamp-1 mt-1 mb-3">
                        {similarItem.description}
                      </p>
                      
                      {/* Add Button */}
                      <button
                        onClick={() => handleAddSimilarItem(similarItem)}
                        disabled={!similarItem.availability}
                        className={`w-full py-2 rounded-lg font-semibold text-sm transition-all ${
                          addedItems[similarItem._id]
                            ? 'bg-green-500 text-white'
                            : similarItem.availability
                              ? 'bg-primary/10 text-primary hover:bg-primary hover:text-white'
                              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }`}
                      >
                        {addedItems[similarItem._id] ? '✓ Added!' : '+ Add'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Browse More */}
          <div className="mt-8 text-center">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 bg-white px-6 py-3 rounded-xl shadow-sm text-primary font-semibold hover:shadow-md transition"
            >
              ← Browse Full Menu
            </Link>
          </div>
        </div>

        {/* Sticky Cart Bar */}
        {cartItems.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg z-50">
            <div className="container py-3 flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{cartItems.reduce((sum, i) => sum + i.quantity, 0)} items in cart</p>
                <p className="text-lg font-bold text-gray-800">
                  ₹{cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0).toFixed(2)}
                </p>
              </div>
              <button
                onClick={() => navigate('/cart')}
                className="bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-dark transition"
              >
                View Cart →
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default FoodDetails;
