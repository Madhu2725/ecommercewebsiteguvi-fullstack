require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  { name: 'Wireless Headphones', description: 'Premium noise-cancelling headphones', price: 99.99, category: 'Electronics', stock: 50, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300' },
  { name: 'Running Shoes', description: 'Lightweight and comfortable running shoes', price: 79.99, category: 'Footwear', stock: 30, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300' },
  { name: 'Backpack', description: 'Durable 30L hiking backpack', price: 49.99, category: 'Bags', stock: 25, image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300' },
  { name: 'Smart Watch', description: 'Fitness tracker with heart rate monitor', price: 149.99, category: 'Electronics', stock: 20, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300' },
  { name: 'Coffee Maker', description: 'Programmable 12-cup coffee maker', price: 59.99, category: 'Kitchen', stock: 15, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300' },
  { name: 'Sunglasses', description: 'UV400 polarized sunglasses', price: 34.99, category: 'Accessories', stock: 40, image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=300' },
];

async function seedIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    await Product.insertMany(products);
    console.log('✅ Seeded 6 products');
  } else {
    console.log(`ℹ️ ${count} products already exist, skipping seed`);
  }
}

module.exports = seedIfEmpty;
