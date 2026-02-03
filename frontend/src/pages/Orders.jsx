import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const response = await api.get('/orders/my');
        setOrders(response.data.data);
      } catch (err) {
        setError('Failed to load orders');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Delivered': return '✅';
      case 'Cancelled': return '❌';
      case 'Out for Delivery': return '🛵';
      case 'Preparing': return '👨‍🍳';
      case 'Pending': return '⏳';
      default: return '📦';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'Out for Delivery': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Preparing': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredOrders = orders.filter(order => {
    if (filter === 'all') return true;
    if (filter === 'active') return !['Delivered', 'Cancelled'].includes(order.orderStatus);
    if (filter === 'completed') return order.orderStatus === 'Delivered';
    if (filter === 'cancelled') return order.orderStatus === 'Cancelled';
    return true;
  });

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const options = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
    return date.toLocaleDateString('en-IN', options);
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  if (!token) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-12">
          <div className="container text-center">
            <div className="bg-white rounded-2xl shadow-lg p-12 max-w-md mx-auto">
              <span className="text-6xl mb-6 block">🔐</span>
              <h1 className="text-2xl font-bold mb-4 text-gray-800">Login Required</h1>
              <p className="text-gray-500 mb-8">
                Please login to view your order history
              </p>
              <Link to="/login" className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition inline-block">
                Login to Continue
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="container py-6">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Your Orders</h1>
            <p className="text-gray-500">Track, view, and manage your food orders</p>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white border-b sticky top-0 z-10">
          <div className="container">
            <div className="flex gap-1 overflow-x-auto py-2">
              {[
                { key: 'all', label: 'All Orders', icon: '📋' },
                { key: 'active', label: 'Active', icon: '🔥' },
                { key: 'completed', label: 'Delivered', icon: '✅' },
                { key: 'cancelled', label: 'Cancelled', icon: '❌' }
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  className={`px-5 py-3 rounded-lg font-semibold transition whitespace-nowrap flex items-center gap-2 ${
                    filter === tab.key
                      ? 'bg-primary text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <span>{tab.icon}</span>
                  {tab.label}
                  {tab.key === 'all' && orders.length > 0 && (
                    <span className={`px-2 py-0.5 rounded-full text-xs ${
                      filter === tab.key ? 'bg-white/20' : 'bg-gray-200'
                    }`}>
                      {orders.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="container py-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl mb-6 flex items-center gap-2">
              <span>⚠️</span> {error}
            </div>
          )}

          {loading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
                  <div className="flex gap-4">
                    <div className="w-24 h-24 bg-gray-200 rounded-xl"></div>
                    <div className="flex-1 space-y-3">
                      <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl shadow-sm">
              <span className="text-6xl mb-4 block">📭</span>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">No orders found</h3>
              <p className="text-gray-500 mb-6">
                {filter === 'all' 
                  ? "You haven't placed any orders yet" 
                  : `No ${filter} orders found`}
              </p>
              <Link to="/menu" className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition inline-block">
                Browse Menu
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => (
                <div key={order._id} className="bg-white rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition">
                  {/* Order Header */}
                  <div className="p-4 border-b bg-gray-50 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${getStatusColor(order.orderStatus)}`}>
                        {getStatusIcon(order.orderStatus)} {order.orderStatus}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600 text-sm">
                        {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
                      </span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Order #{order._id.slice(-8).toUpperCase()}
                    </div>
                  </div>

                  {/* Order Items Preview */}
                  <div className="p-4">
                    <div className="flex gap-4">
                      {/* Item Images */}
                      <div className="flex -space-x-3">
                        {order.items.slice(0, 3).map((item, idx) => (
                          <img
                            key={idx}
                            src={item.menuItem?.image || FALLBACK_IMAGE}
                            alt={item.menuItem?.name}
                            className="w-16 h-16 rounded-xl object-cover border-2 border-white shadow-sm"
                            onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                          />
                        ))}
                        {order.items.length > 3 && (
                          <div className="w-16 h-16 rounded-xl bg-gray-100 border-2 border-white shadow-sm flex items-center justify-center text-gray-500 font-semibold text-sm">
                            +{order.items.length - 3}
                          </div>
                        )}
                      </div>

                      {/* Order Details */}
                      <div className="flex-1">
                        <h3 className="font-bold text-gray-800 mb-1">
                          {order.items.map(item => item.menuItem?.name).slice(0, 2).join(', ')}
                          {order.items.length > 2 && ` & ${order.items.length - 2} more`}
                        </h3>
                        <p className="text-gray-500 text-sm mb-2">
                          {order.items.reduce((sum, item) => sum + item.quantity, 0)} items
                        </p>
                        <p className="text-xl font-bold text-primary">
                          ₹{order.totalAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Order Actions */}
                  <div className="px-4 pb-4 flex gap-3">
                    <Link
                      to={`/orders/${order._id}`}
                      className="flex-1 bg-primary text-white text-center py-3 rounded-xl font-semibold hover:bg-primary-dark transition"
                    >
                      View Details
                    </Link>
                    {order.orderStatus === 'Delivered' && (
                      <button className="px-6 py-3 border-2 border-primary text-primary rounded-xl font-semibold hover:bg-primary hover:text-white transition">
                        Reorder
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Orders;
