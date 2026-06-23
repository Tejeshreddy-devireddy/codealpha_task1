/**
 * Database Seeder
 * Seeds the database with sample products and admin user
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const connectDB = require('./config/db');

const products = [
  {
    name: 'MacBook Pro 16" M3 Max',
    description: 'The most powerful MacBook Pro ever. With M3 Max chip, up to 128GB unified memory, and stunning Liquid Retina XDR display. Perfect for developers and creative professionals.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600',
    ],
    price: 249999,
    originalPrice: 279999,
    discount: 11,
    stock: 15,
    rating: 4.9,
    numReviews: 128,
    featured: true,
    badge: 'Hot',
    specifications: {
      'Processor': 'Apple M3 Max',
      'RAM': '36GB Unified Memory',
      'Storage': '1TB SSD',
      'Display': '16.2" Liquid Retina XDR',
      'Battery': 'Up to 22 hours',
    },
    tags: ['laptop', 'apple', 'macbook', 'professional'],
  },
  {
    name: 'iPhone 15 Pro Max',
    description: 'Titanium design. A17 Pro chip. ProMotion technology. The most advanced iPhone ever built with 48MP triple camera system.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600',
    ],
    price: 134900,
    originalPrice: 149900,
    discount: 10,
    stock: 32,
    rating: 4.8,
    numReviews: 256,
    featured: true,
    badge: 'New',
    specifications: {
      'Chip': 'A17 Pro',
      'Display': '6.7" Super Retina XDR ProMotion',
      'Camera': '48MP Main + 12MP Ultra Wide + 12MP Telephoto',
      'Battery': '4422 mAh',
      'Storage': '256GB / 512GB / 1TB',
    },
    tags: ['iphone', 'apple', 'smartphone', '5g'],
  },
  {
    name: 'Sony WH-1000XM5 Headphones',
    description: 'Industry-leading noise canceling headphones with premium sound quality. 30 hours battery, multipoint connection, and foldable design.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600'],
    price: 24999,
    originalPrice: 34999,
    discount: 29,
    stock: 50,
    rating: 4.7,
    numReviews: 445,
    featured: true,
    badge: 'Sale',
    specifications: {
      'Driver': '30mm',
      'Battery': '30 hours',
      'Noise Canceling': 'Industry-leading',
      'Connectivity': 'Bluetooth 5.2',
      'Weight': '250g',
    },
    tags: ['headphones', 'sony', 'wireless', 'noise-canceling'],
  },
  {
    name: 'Apple Watch Ultra 2',
    description: 'The ultimate sports and adventure watch. Rugged titanium case, precision dual-frequency GPS, and up to 60 hours battery in Low Power Mode.',
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600',
    images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600'],
    price: 89900,
    originalPrice: 99900,
    discount: 10,
    stock: 20,
    rating: 4.8,
    numReviews: 89,
    featured: true,
    badge: 'Hot',
    specifications: {
      'Case': '49mm Titanium',
      'Display': 'Flat Sapphire Crystal',
      'Water Resistance': '100m',
      'Battery': 'Up to 60 hours',
      'Sensors': 'Blood Oxygen, ECG, Temperature',
    },
    tags: ['apple watch', 'smartwatch', 'fitness', 'sports'],
  },
  {
    name: 'Samsung 65" Neo QLED 8K TV',
    description: 'Experience 8K resolution with Neural Quantum Processor 8K. Quantum HDR 64x, Real Depth Enhancer, and Object Tracking Sound+.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600',
    images: ['https://images.unsplash.com/photo-1593784991095-a205069470b6?w=600'],
    price: 399999,
    originalPrice: 449999,
    discount: 11,
    stock: 8,
    rating: 4.6,
    numReviews: 67,
    featured: false,
    badge: 'Limited',
    specifications: {
      'Screen Size': '65 inches',
      'Resolution': '8K (7680 x 4320)',
      'Display': 'Neo QLED',
      'HDR': 'Quantum HDR 64x',
      'Smart TV': 'Tizen OS',
    },
    tags: ['tv', 'samsung', '8k', 'qled'],
  },
  {
    name: 'Nike Air Jordan 4 Retro',
    description: 'The iconic Air Jordan 4 returns in premium materials. Full-length Air-Sole unit, visible Air in heel, and premium leather upper.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600'],
    price: 14999,
    originalPrice: 17999,
    discount: 17,
    stock: 45,
    rating: 4.7,
    numReviews: 312,
    featured: true,
    badge: 'Hot',
    specifications: {
      'Upper': 'Premium Leather',
      'Sole': 'Rubber Outsole',
      'Cushioning': 'Full-length Air-Sole',
      'Closure': 'Lace-up',
      'Available Sizes': '6-13 US',
    },
    tags: ['nike', 'jordan', 'sneakers', 'basketball'],
  },
  {
    name: 'Levi\'s 511 Slim Fit Jeans',
    description: 'The perfect slim fit jeans with just the right amount of stretch. Made with sustainable cotton, these jeans keep you comfortable all day.',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600',
    images: ['https://images.unsplash.com/photo-1542272604-787c3835535d?w=600'],
    price: 3999,
    originalPrice: 5499,
    discount: 27,
    stock: 120,
    rating: 4.5,
    numReviews: 892,
    featured: false,
    badge: 'Sale',
    specifications: {
      'Fit': 'Slim',
      'Material': '99% Cotton, 1% Elastane',
      'Rise': 'Mid-rise',
      'Closure': 'Zipper fly with button',
      'Care': 'Machine washable',
    },
    tags: ['jeans', 'levis', 'denim', 'fashion'],
  },
  {
    name: 'The Psychology of Money',
    description: 'Timeless lessons on wealth, greed, and happiness by Morgan Housel. Learn how to think about money in ways that build long-term financial security.',
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600',
    images: ['https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600'],
    price: 499,
    originalPrice: 699,
    discount: 29,
    stock: 200,
    rating: 4.9,
    numReviews: 2456,
    featured: true,
    badge: 'Hot',
    specifications: {
      'Author': 'Morgan Housel',
      'Pages': '256',
      'Publisher': 'Harriman House',
      'Language': 'English',
      'ISBN': '978-0857199096',
    },
    tags: ['book', 'finance', 'money', 'bestseller'],
  },
  {
    name: 'Atomic Habits',
    description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones by James Clear. The #1 New York Times bestseller on habit formation.',
    category: 'Books',
    image: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600',
    images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600'],
    price: 449,
    originalPrice: 599,
    discount: 25,
    stock: 300,
    rating: 4.8,
    numReviews: 5678,
    featured: false,
    badge: 'Hot',
    specifications: {
      'Author': 'James Clear',
      'Pages': '320',
      'Publisher': 'Penguin Random House',
      'Language': 'English',
      'ISBN': '978-1847941831',
    },
    tags: ['book', 'self-help', 'habits', 'bestseller'],
  },
  {
    name: 'DJI Mini 4 Pro Drone',
    description: 'Compact, lightweight drone with 4K/60fps video, omnidirectional obstacle sensing, and 34-minute flight time. Perfect for creators on the go.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600',
    images: ['https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600'],
    price: 74999,
    originalPrice: 84999,
    discount: 12,
    stock: 12,
    rating: 4.8,
    numReviews: 134,
    featured: true,
    badge: 'New',
    specifications: {
      'Camera': '4K/60fps, 48MP',
      'Flight Time': '34 minutes',
      'Range': '20km',
      'Weight': '249g',
      'Obstacle Sensing': 'Omnidirectional',
    },
    tags: ['drone', 'dji', 'camera', 'photography'],
  },
  {
    name: 'Herman Miller Aeron Chair',
    description: 'The gold standard in ergonomic seating. PostureFit SL support, breathable 8Z Pellicle mesh, and 12-year warranty for ultimate comfort.',
    category: 'Home & Living',
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600',
    images: ['https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=600'],
    price: 189999,
    originalPrice: 199999,
    discount: 5,
    stock: 7,
    rating: 4.9,
    numReviews: 567,
    featured: false,
    badge: 'Limited',
    specifications: {
      'Frame': 'Graphite Aluminum',
      'Mesh': '8Z Pellicle',
      'Lumbar': 'PostureFit SL',
      'Armrests': '4D adjustable',
      'Warranty': '12 years',
    },
    tags: ['chair', 'ergonomic', 'office', 'herman miller'],
  },
  {
    name: 'iPad Pro 12.9" M2',
    description: 'The ultimate iPad experience. M2 chip, Liquid Retina XDR display, Apple Pencil hover, ProRes video, and next-generation Wi-Fi 6E.',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600',
    images: ['https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600'],
    price: 109900,
    originalPrice: 124900,
    discount: 12,
    stock: 25,
    rating: 4.8,
    numReviews: 201,
    featured: true,
    badge: 'Hot',
    specifications: {
      'Chip': 'Apple M2',
      'Display': '12.9" Liquid Retina XDR',
      'Camera': '12MP Wide + 10MP Ultra Wide',
      'Battery': 'Up to 10 hours',
      'Connectivity': 'Wi-Fi 6E, 5G',
    },
    tags: ['ipad', 'apple', 'tablet', 'creative'],
  },
];

const seedDB = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@shopsphere.ai',
      password: 'admin123456',
      role: 'admin',
    });
    console.log('👤 Admin created: admin@shopsphere.ai / admin123456');

    // Create regular user
    const user = await User.create({
      name: 'John Doe',
      email: 'john@example.com',
      password: 'john123456',
      role: 'user',
    });
    console.log('👤 User created: john@example.com / john123456');

    // Create products
    const createdProducts = await Product.insertMany(products);
    console.log(`📦 Created ${createdProducts.length} products`);

    // Create sample order
    await Order.create({
      user: user._id,
      items: [
        {
          product: createdProducts[0]._id,
          name: createdProducts[0].name,
          image: createdProducts[0].image,
          price: createdProducts[0].price,
          quantity: 1,
        },
      ],
      shippingAddress: {
        fullName: 'John Doe',
        address: '123 Main Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        phone: '9876543210',
      },
      paymentMethod: 'COD',
      itemsPrice: createdProducts[0].price,
      taxPrice: Math.round(createdProducts[0].price * 0.18),
      shippingPrice: 0,
      totalAmount: Math.round(createdProducts[0].price * 1.18),
      status: 'Processing',
      statusHistory: [{ status: 'Processing', note: 'Order placed' }],
    });

    console.log('📋 Sample order created');
    console.log('\n✅ Database seeded successfully!');
    console.log('\n🔑 Login Credentials:');
    console.log('   Admin: admin@shopsphere.ai / admin123456');
    console.log('   User:  john@example.com / john123456');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDB();
