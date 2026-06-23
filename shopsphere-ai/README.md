# 🛍️ ShopSphere AI - Premium E-Commerce Platform

> A production-quality, full-stack e-commerce platform inspired by **Apple**, **Shopify**, **Stripe**, and **Tesla**.

![ShopSphere AI](https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=1200)

---

## ✨ Features

### 🎨 Design
- **Dark Mode Default** with Light Mode toggle
- **Glassmorphism** UI elements
- **Premium Gradient Effects** throughout
- **GSAP-inspired animations** (CSS & Vanilla JS)
- **AOS Scroll Animations** (custom implementation)
- **Magnetic Buttons** effect
- **Parallax Scrolling** effects
- **Animated Preloader**
- **Toast Notifications**
- **Loading Skeletons**
- **Fully Responsive** (Mobile, Tablet, Desktop)

### 📄 Pages
| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Hero, Categories, Featured Products, Testimonials |
| Products | `/products.html` | Search, Filter, Sort, Pagination |
| Product Detail | `/product-detail.html?id=` | Gallery, Reviews, Similar Products |
| Cart | `/cart.html` | Item Management, Order Summary |
| Checkout | `/checkout.html` | Multi-step: Shipping → Review → Confirmation |
| Login | `/login.html` | JWT Auth with demo credentials |
| Register | `/register.html` | Password strength indicator |
| Dashboard | `/dashboard.html` | Profile, Orders, Wishlist, Addresses |
| Orders | `/orders.html` | Order tracking with timeline |
| Admin | `/admin.html` | Full CRUD dashboard |

### 🔧 Backend API
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/profile` | Private |
| PUT | `/api/auth/profile` | Private |
| GET | `/api/products` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | Admin |
| PUT | `/api/products/:id` | Admin |
| DELETE | `/api/products/:id` | Admin |
| POST | `/api/orders` | Private |
| GET | `/api/orders/my` | Private |
| GET | `/api/orders` | Admin |
| PUT | `/api/orders/:id/status` | Admin |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- MongoDB (local or Atlas)
- npm

### Installation

```bash
# 1. Navigate to backend
cd shopsphere-ai/backend

# 2. Install dependencies
npm install

# 3. Configure environment (edit .env)
# MONGODB_URI=mongodb://localhost:27017/shopsphere
# JWT_SECRET=your_secret_key
# PORT=5000

# 4. Seed the database with sample products
npm run seed

# 5. Start the server
npm run dev
```

### Access the Application
- **Frontend:** Open `frontend/index.html` directly in browser (or served via Express)
- **Backend API:** `http://localhost:5000/api`
- **With Express serving:** `http://localhost:5000`

---

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@shopsphere.ai` | `admin123456` |
| User | `john@example.com` | `john123456` |

---

## 🏗️ Project Structure

```
shopsphere-ai/
├── backend/
│   ├── config/
│   │   └── db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js  # Auth logic
│   │   ├── productController.js # Product CRUD
│   │   └── orderController.js  # Order management
│   ├── middleware/
│   │   └── auth.js            # JWT verification
│   ├── models/
│   │   ├── User.js            # User schema
│   │   ├── Product.js         # Product schema
│   │   └── Order.js           # Order schema
│   ├── routes/
│   │   ├── auth.js            # Auth routes
│   │   ├── products.js        # Product routes
│   │   └── orders.js          # Order routes
│   ├── .env                   # Environment variables
│   ├── package.json
│   ├── seed.js                # Database seeder
│   └── server.js              # Express server
│
└── frontend/
    ├── css/
    │   └── styles.css         # Complete design system
    ├── js/
    │   └── main.js            # Core utilities
    ├── index.html             # Home page
    ├── products.html          # Product listing
    ├── product-detail.html    # Product details
    ├── cart.html              # Shopping cart
    ├── checkout.html          # Checkout flow
    ├── login.html             # Sign in
    ├── register.html          # Registration
    ├── dashboard.html         # User dashboard
    ├── orders.html            # Order tracking
    └── admin.html             # Admin panel
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Styling | Custom CSS Design System (Dark Mode, Glassmorphism) |
| Animations | CSS animations, Intersection Observer API, requestAnimationFrame |
| Backend | Node.js, Express.js |
| Database | MongoDB with Mongoose ODM |
| Authentication | JWT (JSON Web Tokens) |
| Password Security | bcryptjs (12 salt rounds) |

---

## 🔒 Security Features
- JWT tokens with 30-day expiration
- Password hashing with bcrypt (12 rounds)
- Protected routes middleware
- Admin role-based access control
- Input validation on all endpoints
- CORS configuration

---

## 📱 Responsive Breakpoints
- **Desktop:** 1200px+
- **Tablet:** 768px - 1199px
- **Mobile:** < 768px

---

## 🌟 Extra Features
- 🌙 Dark/Light mode toggle with localStorage persistence
- ❤️ Wishlist (localStorage based)
- 🕐 Recently viewed products
- 🔍 Search with live suggestions
- 🎯 Category & price filters
- 📄 Multi-step checkout with smooth transitions
- 📊 Order status timeline visualization
- 🏆 Admin analytics dashboard
- 📱 Mobile-first responsive design
- 🔄 Product image zoom on hover
- 🛒 Animated cart badge counter
- ✨ Magnetic button effects
- 🎆 Success animations on order placement

---

## 💻 Development

```bash
# Start development server with hot reload
npm run dev

# Seed database
npm run seed

# Production start
npm start
```

---

Built with ❤️ as a premium e-commerce platform demonstration.
