#!/bin/bash
# ShopSphere AI - Quick Start Script

echo "╔═══════════════════════════════════════════╗"
echo "║         ShopSphere AI - Starting Up        ║"
echo "╚═══════════════════════════════════════════╝"
echo ""

# Navigate to backend
cd "$(dirname "$0")/backend"

echo "📦 Installing dependencies..."
npm install

echo ""
echo "🌱 Do you want to seed the database with sample data?"
echo "   This will create admin user and 12 sample products"
read -p "   Seed database? (y/N): " seed_choice

if [[ "$seed_choice" =~ ^[Yy]$ ]]; then
    echo "🌱 Seeding database..."
    npm run seed
    echo ""
fi

echo "🚀 Starting ShopSphere AI server..."
echo ""
echo "📡 Server: http://localhost:3001"
echo "🛍️  Frontend: http://localhost:3001"
echo "🔧 Admin: http://localhost:3001/admin.html"
echo "📚 API: http://localhost:3001/api"
echo ""
echo "🔑 Demo Credentials:"
echo "   Admin: admin@shopsphere.ai / admin123456"
echo "   User:  john@example.com / john123456"
echo ""

npm run dev
