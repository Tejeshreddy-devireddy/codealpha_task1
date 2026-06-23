/**
 * ShopSphere AI - Main JavaScript
 * Core utilities: API, Cart, Auth, Toast, Animations
 */

// ==============================
// Configuration
// ==============================
const API_BASE = 'http://localhost:3001/api';

// ==============================
// API Client
// ==============================
const api = {
  async request(endpoint, options = {}) {
    const token = localStorage.getItem('ss_token');
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  get: (endpoint) => api.request(endpoint),
  post: (endpoint, body) => api.request(endpoint, { method: 'POST', body: JSON.stringify(body) }),
  put: (endpoint, body) => api.request(endpoint, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (endpoint) => api.request(endpoint, { method: 'DELETE' }),
};

// ==============================
// Authentication Manager
// ==============================
const Auth = {
  getToken: () => localStorage.getItem('ss_token'),
  getUser: () => JSON.parse(localStorage.getItem('ss_user') || 'null'),
  isLoggedIn: () => !!localStorage.getItem('ss_token'),
  isAdmin: () => {
    const user = Auth.getUser();
    return user && user.role === 'admin';
  },

  login(token, user) {
    localStorage.setItem('ss_token', token);
    localStorage.setItem('ss_user', JSON.stringify(user));
    this.updateNavUI();
  },

  logout() {
    localStorage.removeItem('ss_token');
    localStorage.removeItem('ss_user');
    this.updateNavUI();
    window.location.href = '/';
  },

  updateNavUI() {
    const user = this.getUser();
    const navAuth = document.getElementById('nav-auth');
    const navUser = document.getElementById('nav-user');
    const navUserName = document.getElementById('nav-user-name');
    const navAdmin = document.getElementById('nav-admin');

    if (user && navAuth && navUser) {
      navAuth.classList.add('hidden');
      navUser.classList.remove('hidden');
      if (navUserName) navUserName.textContent = user.name.split(' ')[0];
    } else if (navAuth && navUser) {
      navAuth.classList.remove('hidden');
      navUser.classList.add('hidden');
    }

    if (navAdmin) {
      navAdmin.style.display = user && user.role === 'admin' ? 'flex' : 'none';
    }
  },
};

// ==============================
// Cart Manager
// ==============================
const Cart = {
  getItems: () => JSON.parse(localStorage.getItem('ss_cart') || '[]'),

  saveItems(items) {
    localStorage.setItem('ss_cart', JSON.stringify(items));
    this.updateBadge();
    this.updateTotal();
  },

  addItem(product, quantity = 1) {
    const items = this.getItems();
    const existingIndex = items.findIndex((i) => i.product === product._id);

    if (existingIndex >= 0) {
      items[existingIndex].quantity += quantity;
    } else {
      items.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        category: product.category,
        quantity,
      });
    }

    this.saveItems(items);
    this.animateCartIcon();
    Toast.success(`${product.name} added to cart! 🛒`);
  },

  removeItem(productId) {
    const items = this.getItems().filter((i) => i.product !== productId);
    this.saveItems(items);
  },

  updateQuantity(productId, quantity) {
    const items = this.getItems();
    const index = items.findIndex((i) => i.product === productId);
    if (index >= 0) {
      if (quantity <= 0) {
        items.splice(index, 1);
      } else {
        items[index].quantity = quantity;
      }
    }
    this.saveItems(items);
  },

  clearCart() {
    localStorage.removeItem('ss_cart');
    this.updateBadge();
  },

  getTotal() {
    return this.getItems().reduce((total, item) => total + item.price * item.quantity, 0);
  },

  getCount() {
    return this.getItems().reduce((count, item) => count + item.quantity, 0);
  },

  updateBadge() {
    const badges = document.querySelectorAll('.cart-badge');
    const count = this.getCount();
    badges.forEach((badge) => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  updateTotal() {
    const totalEls = document.querySelectorAll('.cart-total-display');
    totalEls.forEach((el) => {
      el.textContent = formatPrice(this.getTotal());
    });
  },

  animateCartIcon() {
    const cartBtns = document.querySelectorAll('.cart-icon-btn');
    cartBtns.forEach((btn) => {
      btn.classList.add('cart-animate');
      setTimeout(() => btn.classList.remove('cart-animate'), 500);
    });
  },
};

// ==============================
// Wishlist Manager
// ==============================
const Wishlist = {
  getItems: () => JSON.parse(localStorage.getItem('ss_wishlist') || '[]'),

  isWishlisted: (productId) => Wishlist.getItems().includes(productId),

  toggle(productId, productName) {
    const items = this.getItems();
    const index = items.indexOf(productId);

    if (index >= 0) {
      items.splice(index, 1);
      Toast.info(`Removed from wishlist`);
    } else {
      items.push(productId);
      Toast.success(`Added to wishlist ❤️`);
    }

    localStorage.setItem('ss_wishlist', JSON.stringify(items));
    return index < 0; // returns true if added
  },
};

// ==============================
// Recently Viewed
// ==============================
const RecentlyViewed = {
  add(productId) {
    const items = JSON.parse(localStorage.getItem('ss_recently_viewed') || '[]');
    const filtered = items.filter((id) => id !== productId);
    filtered.unshift(productId);
    localStorage.setItem('ss_recently_viewed', JSON.stringify(filtered.slice(0, 10)));
  },

  get: () => JSON.parse(localStorage.getItem('ss_recently_viewed') || '[]'),
};

// ==============================
// Toast Notifications
// ==============================
const Toast = {
  container: null,

  init() {
    if (!document.getElementById('toast-container')) {
      this.container = document.createElement('div');
      this.container.id = 'toast-container';
      document.body.appendChild(this.container);
    } else {
      this.container = document.getElementById('toast-container');
    }
  },

  show(message, type = 'info', duration = 4000) {
    if (!this.container) this.init();

    const icons = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type]}</span>
      <span class="toast-message">${message}</span>
      <span class="toast-close">✕</span>
    `;

    this.container.appendChild(toast);

    toast.querySelector('.toast-close').addEventListener('click', () => this.remove(toast));

    setTimeout(() => this.remove(toast), duration);
    return toast;
  },

  remove(toast) {
    toast.classList.add('removing');
    setTimeout(() => toast.remove(), 300);
  },

  success: (msg, duration) => Toast.show(msg, 'success', duration),
  error: (msg, duration) => Toast.show(msg, 'error', duration),
  info: (msg, duration) => Toast.show(msg, 'info', duration),
  warning: (msg, duration) => Toast.show(msg, 'warning', duration),
};

// ==============================
// Utility Functions
// ==============================
function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function generateStars(rating) {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    if (i <= Math.floor(rating)) {
      stars.push('<span class="star">★</span>');
    } else if (i - 0.5 <= rating) {
      stars.push('<span class="star" style="opacity:0.6">★</span>');
    } else {
      stars.push('<span class="star" style="opacity:0.2">★</span>');
    }
  }
  return `<div class="stars">${stars.join('')}</div>`;
}

function createProductCard(product) {
  const isWishlisted = Wishlist.isWishlisted(product._id);
  const discount = product.discount || 0;

  return `
    <div class="product-card" data-id="${product._id}">
      <div class="product-image-wrapper">
        ${product.badge ? `<span class="product-badge badge-${product.badge.toLowerCase()}">${product.badge}</span>` : ''}
        <img src="${product.image}" alt="${product.name}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1560343090-f0409e92791a?w=400'">
        <div class="product-actions-overlay">
          <button class="btn btn-primary btn-sm" onclick="event.stopPropagation(); addToCartFromCard('${product._id}')">
            🛒 Add to Cart
          </button>
          <button class="btn btn-secondary btn-sm" onclick="event.stopPropagation(); window.location.href='/product-detail.html?id=${product._id}'">
            👁 View
          </button>
        </div>
        <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlistCard('${product._id}', '${product.name}', this)">
          ${isWishlisted ? '❤️' : '🤍'}
        </button>
      </div>
      <div class="product-info" onclick="window.location.href='/product-detail.html?id=${product._id}'">
        <div class="product-category">${product.category}</div>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-rating">
          ${generateStars(product.rating)}
          <span class="rating-count">(${product.numReviews || 0})</span>
        </div>
        <div class="product-price">
          <span class="price-current">${formatPrice(product.price)}</span>
          ${product.originalPrice ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ''}
          ${discount ? `<span class="price-discount">-${discount}%</span>` : ''}
        </div>
      </div>
      <div class="product-card-footer">
        <button class="btn btn-primary w-full" style="flex:1" onclick="addToCartFromCard('${product._id}')">
          Add to Cart
        </button>
      </div>
    </div>
  `;
}

// Product cache for instant add-to-cart from product cards
const productCache = {};

async function addToCartFromCard(productId) {
  try {
    if (productCache[productId]) {
      Cart.addItem(productCache[productId]);
      return;
    }
    const data = await api.get(`/products/${productId}`);
    productCache[productId] = data.product;
    Cart.addItem(data.product);
  } catch (error) {
    Toast.error('Failed to add product to cart');
  }
}

function toggleWishlistCard(productId, productName, btn) {
  const added = Wishlist.toggle(productId, productName);
  btn.textContent = added ? '❤️' : '🤍';
  btn.classList.toggle('active', added);
}

// ==============================
// AOS - Scroll Animations
// ==============================
function initAOS() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('aos-animate');
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  document.querySelectorAll('[data-aos]').forEach((el) => observer.observe(el));
}

// ==============================
// Animated Counters
// ==============================
function animateCounter(el, target, duration = 2000) {
  const startTime = Date.now();
  const startValue = 0;

  const update = () => {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(startValue + (target - startValue) * eased);

    el.textContent = current.toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      el.textContent = target.toLocaleString();
    }
  };

  update();
}

function initCounters() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        animateCounter(el, target);
        observer.unobserve(el);
      }
    });
  });

  document.querySelectorAll('[data-count]').forEach((el) => observer.observe(el));
}

// ==============================
// Navbar Scroll Effect
// ==============================
function initNavbar() {
  const navbar = document.querySelector('.navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ==============================
// Preloader
// ==============================
function hidePreloader() {
  const preloader = document.getElementById('preloader');
  if (preloader) {
    setTimeout(() => {
      preloader.classList.add('hidden');
    }, 800);
  }
}

// ==============================
// Theme Toggle
// ==============================
function initTheme() {
  const savedTheme = localStorage.getItem('ss_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('ss_theme', next);
}

// ==============================
// Mobile Navigation
// ==============================
function initMobileNav() {
  const hamburger = document.querySelector('.hamburger');
  const mobileNav = document.querySelector('.mobile-nav');
  const closeBtn = document.querySelector('.mobile-nav-close');

  if (!hamburger || !mobileNav) return;

  hamburger.addEventListener('click', () => {
    mobileNav.classList.add('open');
    document.body.style.overflow = 'hidden';
  });

  const close = () => {
    mobileNav.classList.remove('open');
    document.body.style.overflow = '';
  };

  if (closeBtn) closeBtn.addEventListener('click', close);

  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', close);
  });
}

// ==============================
// Magnetic Buttons
// ==============================
function initMagneticButtons() {
  document.querySelectorAll('.magnetic-btn').forEach((btn) => {
    btn.addEventListener('mousemove', (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2}px)`;
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = '';
    });
  });
}

// ==============================
// Parallax Effect
// ==============================
function initParallax() {
  window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.parallax) || 0.5;
      el.style.transform = `translateY(${scrolled * speed}px)`;
    });
  });
}

// ==============================
// Smooth Scroll
// ==============================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      e.preventDefault();
      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ==============================
// Lazy Loading Images
// ==============================
function initLazyLoading() {
  if ('loading' in HTMLImageElement.prototype) return; // Native lazy loading support

  const imageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src;
        imageObserver.unobserve(img);
      }
    });
  });

  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    imageObserver.observe(img);
  });
}

// ==============================
// Create Skeleton Cards
// ==============================
function createSkeletonCards(count = 8) {
  return Array(count)
    .fill('')
    .map(
      () => `
    <div class="skeleton-card">
      <div class="skeleton-image"></div>
      <div style="padding: 1rem;">
        <div class="skeleton-text" style="width: 40%; height: 12px;"></div>
        <div class="skeleton-text" style="width: 80%;"></div>
        <div class="skeleton-text" style="width: 60%;"></div>
        <div class="skeleton-text" style="width: 50%; height: 20px;"></div>
      </div>
    </div>
  `
    )
    .join('');
}

// ==============================
// Global Init
// ==============================
document.addEventListener('DOMContentLoaded', () => {
  // Initialize all core features
  Toast.init();
  initTheme();
  initNavbar();
  initMobileNav();
  initSmoothScroll();
  initParallax();
  initLazyLoading();
  hidePreloader();
  Auth.updateNavUI();
  Cart.updateBadge();

  // AOS and counters after short delay
  setTimeout(() => {
    initAOS();
    initCounters();
    initMagneticButtons();
  }, 100);

  // Theme toggle button
  const themeToggle = document.getElementById('theme-toggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', toggleTheme);
  }

  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      Auth.logout();
    });
  }
});

// Export for use in other files
window.SS = { api, Auth, Cart, Wishlist, RecentlyViewed, Toast, formatPrice, formatDate, generateStars, createProductCard, createSkeletonCards };
