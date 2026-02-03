# 🍔 Cognetix Food Ordering System

A full-stack online food ordering application with a modern Swiggy/Zomato-style UI built with React and Node.js.

![Food Ordering](https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=400&fit=crop)

## ✨ Features

### Customer Features
- 🏠 **Home Page** - Browse restaurants and featured items
- 🍕 **Menu Page** - Filter by category, search items, Swiggy-style compact cards
- 🛒 **Cart System** - Add/remove items with inline quantity controls
- 📦 **Order Tracking** - Real-time order status with visual progress tracker
- ❤️ **Wishlist** - Save favorite items for later
- 🔔 **Notifications** - Stay updated on order status
- ⭐ **Reviews** - Rate and review your orders

### Admin Features
- 📊 **Dashboard** - Analytics and insights
- 🍽️ **Menu Management** - Add, edit, delete menu items
- 📋 **Order Management** - View and update order statuses
- 👥 **User Management** - Manage customer accounts
- 🎫 **Coupon Management** - Create and manage discount coupons

## 🛠️ Tech Stack

### Frontend
- **React** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Axios** - API calls
- **Context API** - State management

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - ODM
- **JWT** - Authentication
- **Bcrypt** - Password hashing

## 📁 Project Structure

```
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── context/        # React Context (Cart)
│   │   ├── pages/          # Page components
│   │   └── services/       # API service
│   └── package.json
│
├── backend/
│   ├── config/             # Database configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Auth middleware
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v16+)
- MongoDB Atlas account or local MongoDB
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/swarnaraja-sekhar/Cognetix_Food_Ordering.git
   cd Cognetix_Food_Ordering
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the backend folder:
   ```env
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```

4. **Seed Database**
   ```bash
   node quickSeed.js
   ```

5. **Start Backend Server**
   ```bash
   npm run dev
   ```

6. **Setup Frontend**
   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

7. **Open Application**
   - Frontend: http://localhost:3001
   - Backend API: http://localhost:5000

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Menu
- `GET /api/menu` - Get all menu items
- `GET /api/menu/:id` - Get single item
- `POST /api/menu` - Create item (Admin)
- `PUT /api/menu/:id` - Update item (Admin)
- `DELETE /api/menu/:id` - Delete item (Admin)

### Orders
- `GET /api/orders` - Get user orders
- `POST /api/orders` - Create new order
- `GET /api/orders/:id` - Get order details
- `PUT /api/orders/:id` - Update order status

### Wishlist
- `GET /api/wishlist` - Get user wishlist
- `POST /api/wishlist` - Add to wishlist
- `DELETE /api/wishlist/:id` - Remove from wishlist

## 🎨 UI Features

- **Swiggy/Zomato Style Design** - Modern, clean interface
- **Responsive Layout** - Works on all devices
- **Sticky Cart Bar** - Quick access to cart from any page
- **Inline Quantity Controls** - Add items without leaving the page
- **Split Layout Details Page** - Item info on left, ordering on right
- **Visual Order Tracking** - Progress steps for order status

## 👤 Default Admin Credentials

```
Email: admin@food.com
Password: admin123
```

## 📸 Screenshots

### Home Page
Modern landing page with featured restaurants and items

### Menu Page
Compact food cards with filters and search

### Food Details
Split layout with item details and order controls

### Orders
Track your orders with visual progress indicators

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👨‍💻 Author

**Swarna Raja Sekhar**

---

⭐ Star this repository if you found it helpful!
