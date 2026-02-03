import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import Navbar from '../components/Navbar';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&h=500&fit=crop';

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data.data);
      } catch (err) {
        setError('Failed to load order details');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, token, navigate]);

  const getStatusInfo = (status) => {
    const statusMap = {
      'Pending': { icon: '⏳', color: 'bg-gray-500', text: 'Order Placed', desc: 'Waiting for restaurant to confirm' },
      'Preparing': { icon: '👨‍🍳', color: 'bg-yellow-500', text: 'Preparing', desc: 'Restaurant is preparing your food' },
      'Out for Delivery': { icon: '🛵', color: 'bg-blue-500', text: 'On the Way', desc: 'Your order is out for delivery' },
      'Delivered': { icon: '✅', color: 'bg-green-500', text: 'Delivered', desc: 'Order has been delivered' },
      'Cancelled': { icon: '❌', color: 'bg-red-500', text: 'Cancelled', desc: 'Order was cancelled' }
    };
    return statusMap[status] || statusMap['Pending'];
  };

  const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered'];
  
  const getStatusProgress = (status) => {
    if (status === 'Cancelled') return -1;
    return statuses.indexOf(status);
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
    return date.toLocaleDateString('en-IN', options);
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-12">
          <div className="container max-w-3xl">
            <div className="bg-white rounded-2xl shadow-sm p-8 animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
              <div className="space-y-4">
                <div className="h-24 bg-gray-200 rounded-xl"></div>
                <div className="h-24 bg-gray-200 rounded-xl"></div>
                <div className="h-24 bg-gray-200 rounded-xl"></div>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (error || !order) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-12">
          <div className="container text-center">
            <div className="bg-white rounded-2xl shadow-sm p-12 max-w-md mx-auto">
              <span className="text-6xl mb-6 block">😕</span>
              <h2 className="text-2xl font-bold text-gray-800 mb-4">{error || 'Order not found'}</h2>
              <button
                onClick={() => navigate('/orders')}
                className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-dark transition"
              >
                Back to Orders
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  const progress = getStatusProgress(order.orderStatus);
  const statusInfo = getStatusInfo(order.orderStatus);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <div className="bg-white shadow-sm">
          <div className="container py-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex items-center gap-2 text-gray-600 hover:text-primary font-semibold transition"
            >
              <span>←</span> Back to Orders
            </button>
          </div>
        </div>

        <div className="container py-6 max-w-3xl">
          {/* Order Status Card */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
            {/* Status Header */}
            <div className={`${statusInfo.color} text-white p-6`}>
              <div className="flex items-center gap-4">
                <span className="text-5xl">{statusInfo.icon}</span>
                <div>
                  <h1 className="text-2xl font-bold">{statusInfo.text}</h1>
                  <p className="opacity-90">{statusInfo.desc}</p>
                </div>
              </div>
            </div>

            {/* Progress Tracker */}
            {order.orderStatus !== 'Cancelled' && (
              <div className="p-6 border-b">
                <div className="flex items-center justify-between relative">
                  {/* Progress Line */}
                  <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
                    <div 
                      className="h-full bg-primary transition-all duration-500"
                      style={{ width: `${(progress / (statuses.length - 1)) * 100}%` }}
                    ></div>
                  </div>
                  
                  {statuses.map((status, idx) => (
                    <div key={status} className="flex flex-col items-center relative z-10">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                          idx <= progress 
                            ? 'bg-primary text-white shadow-lg' 
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {idx <= progress ? '✓' : idx + 1}
                      </div>
                      <p className={`text-xs mt-2 text-center font-medium ${
                        idx <= progress ? 'text-primary' : 'text-gray-400'
                      }`}>
                        {status}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Order Info */}
            <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Order ID</p>
                <p className="font-bold text-gray-800">#{order._id.slice(-8).toUpperCase()}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Placed on</p>
                <p className="font-semibold text-gray-800">{formatDate(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Time</p>
                <p className="font-semibold text-gray-800">{formatTime(order.createdAt)}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Payment</p>
                <span className={`inline-block px-2 py-1 rounded-lg text-xs font-semibold ${
                  order.paymentStatus === 'Paid' 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.paymentStatus || 'Pending'}
                </span>
              </div>
            </div>
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span>🛒</span> Order Items
              </h2>
            </div>
            <div className="divide-y">
              {order.items.map((item, idx) => (
                <div key={idx} className="p-4 flex gap-4 hover:bg-gray-50 transition">
                  <img
                    src={item.menuItem?.image || FALLBACK_IMAGE}
                    alt={item.menuItem?.name}
                    className="w-20 h-20 rounded-xl object-cover"
                    onError={(e) => { e.target.src = FALLBACK_IMAGE; }}
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800">{item.menuItem?.name || 'Unknown Item'}</h3>
                    <p className="text-gray-500 text-sm">{item.menuItem?.category}</p>
                    <p className="text-gray-400 text-sm">{item.menuItem?.restaurant}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-500 text-sm">Qty: {item.quantity}</p>
                    <p className="font-bold text-primary text-lg">
                      ₹{(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bill Details */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span>🧾</span> Bill Details
              </h2>
            </div>
            <div className="p-6 space-y-3">
              <div className="flex justify-between text-gray-600">
                <span>Item Total</span>
                <span>₹{order.items.reduce((sum, item) => sum + (item.price * item.quantity), 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span className="text-green-600">FREE</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Taxes & Charges</span>
                <span>₹0.00</span>
              </div>
              <div className="border-t pt-3 flex justify-between font-bold text-lg">
                <span>Grand Total</span>
                <span className="text-primary">₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Delivery Address */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden mb-6">
            <div className="p-6 border-b">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <span>📍</span> Delivery Address
              </h2>
            </div>
            <div className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                  <span className="text-primary">🏠</span>
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Home</h3>
                  <p className="text-gray-600">{order.address}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-4">
            <button
              onClick={() => navigate('/orders')}
              className="flex-1 bg-gray-100 text-gray-700 py-4 rounded-xl font-semibold hover:bg-gray-200 transition"
            >
              Back to Orders
            </button>
            {order.orderStatus === 'Delivered' && (
              <button className="flex-1 bg-primary text-white py-4 rounded-xl font-semibold hover:bg-primary-dark transition">
                ⭐ Rate Order
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default OrderDetails;
