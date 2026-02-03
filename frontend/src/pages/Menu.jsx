import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';
import FoodCard from '../components/FoodCard';
import { useCart } from '../context/CartContext';

const Menu = () => {
  const [items, setItems] = useState([]);
  const [filteredItems, setFilteredItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedRestaurant, setSelectedRestaurant] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  const [restaurants, setRestaurants] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const { cartItems } = useCart();
  const navigate = useNavigate();

  // Category icons like Swiggy
  const categoryIcons = {
    'Pizza': '🍕',
    'Burger': '🍔',
    'Drinks': '🥤',
    'Dessert': '🍰',
    'Salad': '🥗',
    'Pasta': '🍝',
    'Rice': '🍚',
    'Biryani': '🍛',
    'Bread': '🫓',
    'Tandoor': '🍗',
    'Other': '🍽️'
  };

  // Fetch menu items
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        setLoading(true);
        const response = await api.get('/menu');
        const data = response.data.data;
        setItems(data);
        setFilteredItems(data);
        
        // Extract unique restaurants
        const uniqueRestaurants = [...new Set(data.map(item => item.restaurant))];
        setRestaurants(uniqueRestaurants.sort());
      } catch (err) {
        setError('Failed to load menu');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchMenu();
  }, []);

  // Get unique categories from items
  const categories = [...new Set(items.map(item => item.category))];

  // Filter and sort items
  useEffect(() => {
    let filtered = [...items];

    // Category filter
    if (selectedCategory) {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    // Restaurant filter
    if (selectedRestaurant) {
      filtered = filtered.filter((item) => item.restaurant === selectedRestaurant);
    }

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.restaurant.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Price range filter
    if (priceRange !== 'all') {
      switch (priceRange) {
        case 'under100':
          filtered = filtered.filter(item => item.price < 100);
          break;
        case '100-200':
          filtered = filtered.filter(item => item.price >= 100 && item.price <= 200);
          break;
        case '200-300':
          filtered = filtered.filter(item => item.price >= 200 && item.price <= 300);
          break;
        case 'above300':
          filtered = filtered.filter(item => item.price > 300);
          break;
      }
    }

    // Sorting
    switch (sortBy) {
      case 'priceLow':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'priceHigh':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        break;
    }

    setFilteredItems(filtered);
  }, [selectedCategory, selectedRestaurant, searchTerm, priceRange, sortBy, items]);

  const clearAllFilters = () => {
    setSelectedCategory('');
    setSelectedRestaurant('');
    setSearchTerm('');
    setPriceRange('all');
    setSortBy('default');
  };

  const activeFiltersCount = [
    selectedCategory,
    selectedRestaurant,
    priceRange !== 'all' ? priceRange : '',
    sortBy !== 'default' ? sortBy : ''
  ].filter(Boolean).length;

  return (
    <>
      <Navbar />
      <div className="bg-gray-50 min-h-screen">
        {/* Swiggy-style Header */}
        <div className="bg-white shadow-sm sticky top-0 z-40">
          <div className="container py-4">
            {/* Search Bar */}
            <div className="relative mb-4">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 text-xl">🔍</span>
              <input
                type="text"
                placeholder="Search for restaurants, dishes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-4 border-2 border-gray-200 rounded-xl focus:border-primary focus:outline-none text-lg bg-gray-50"
              />
              {searchTerm && (
                <button 
                  onClick={() => setSearchTerm('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Filter Toggle & Sort */}
            <div className="flex items-center justify-between gap-4">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition ${
                  showFilters || activeFiltersCount > 0
                    ? 'bg-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>⚙️</span>
                Filters
                {activeFiltersCount > 0 && (
                  <span className="bg-white text-primary px-2 py-0.5 rounded-full text-xs font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 rounded-lg border-2 border-gray-200 focus:border-primary focus:outline-none font-semibold bg-white"
              >
                <option value="default">Sort: Relevance</option>
                <option value="priceLow">Price: Low to High</option>
                <option value="priceHigh">Price: High to Low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expanded Filters Panel */}
        {showFilters && (
          <div className="bg-white border-b shadow-lg">
            <div className="container py-6 space-y-6">
              {/* Restaurant Filter */}
              <div>
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span>🏪</span> Restaurants
                </h3>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => setSelectedRestaurant('')}
                    className={`px-4 py-2 rounded-full font-medium transition text-sm ${
                      selectedRestaurant === ''
                        ? 'bg-primary text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All Restaurants
                  </button>
                  {restaurants.map((restaurant) => (
                    <button
                      key={restaurant}
                      onClick={() => setSelectedRestaurant(restaurant)}
                      className={`px-4 py-2 rounded-full font-medium transition text-sm ${
                        selectedRestaurant === restaurant
                          ? 'bg-primary text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {restaurant}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range Filter */}
              <div>
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                  <span>💰</span> Price Range
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    { value: 'all', label: 'All Prices' },
                    { value: 'under100', label: 'Under ₹100' },
                    { value: '100-200', label: '₹100 - ₹200' },
                    { value: '200-300', label: '₹200 - ₹300' },
                    { value: 'above300', label: 'Above ₹300' }
                  ].map((range) => (
                    <button
                      key={range.value}
                      onClick={() => setPriceRange(range.value)}
                      className={`px-4 py-2 rounded-full font-medium transition text-sm ${
                        priceRange === range.value
                          ? 'bg-green-500 text-white shadow-md'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {range.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear Filters */}
              {activeFiltersCount > 0 && (
                <button
                  onClick={clearAllFilters}
                  className="text-red-500 font-semibold hover:text-red-600 flex items-center gap-2"
                >
                  <span>🗑️</span> Clear All Filters
                </button>
              )}
            </div>
          </div>
        )}

        {/* Category Scroll - Swiggy Style */}
        <div className="bg-white py-4 shadow-sm overflow-x-auto">
          <div className="container">
            <div className="flex gap-6 min-w-max">
              <button
                onClick={() => setSelectedCategory('')}
                className={`flex flex-col items-center gap-2 p-3 rounded-xl transition min-w-[80px] ${
                  selectedCategory === ''
                    ? 'bg-primary/10 border-2 border-primary'
                    : 'hover:bg-gray-100 border-2 border-transparent'
                }`}
              >
                <span className="text-3xl">🍽️</span>
                <span className={`text-sm font-semibold ${selectedCategory === '' ? 'text-primary' : 'text-gray-700'}`}>
                  All
                </span>
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl transition min-w-[80px] ${
                    selectedCategory === cat
                      ? 'bg-primary/10 border-2 border-primary'
                      : 'hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  <span className="text-3xl">{categoryIcons[cat] || '🍽️'}</span>
                  <span className={`text-sm font-semibold ${selectedCategory === cat ? 'text-primary' : 'text-gray-700'}`}>
                    {cat}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="container py-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Results Info */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                {selectedRestaurant || selectedCategory || 'All Dishes'}
              </h1>
              <p className="text-gray-500">
                {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} found
              </p>
            </div>
          </div>

          {/* Items Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl shadow-md animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-xl"></div>
                  <div className="p-4 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl shadow-sm">
              <span className="text-6xl mb-4 block">🍽️</span>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No items found</h3>
              <p className="text-gray-500 mb-6">Try adjusting your filters or search term</p>
              <button
                onClick={clearAllFilters}
                className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-dark transition"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-24">
              {filteredItems.map((item) => (
                <FoodCard key={item._id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Sticky Cart Bar */}
        {cartItems.length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-primary text-white shadow-2xl z-50 transform transition-transform">
            <div className="container py-3">
              <button
                onClick={() => navigate('/cart')}
                className="w-full flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 rounded-lg px-3 py-1">
                    <span className="font-bold">{cartItems.reduce((sum, i) => sum + i.quantity, 0)}</span>
                    <span className="text-sm ml-1">items</span>
                  </div>
                  <span className="font-bold text-lg">
                    ₹{cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0).toFixed(0)}
                  </span>
                  <span className="text-white/70 text-sm">plus taxes</span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  View Cart
                  <span className="text-xl">→</span>
                </div>
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Menu;
