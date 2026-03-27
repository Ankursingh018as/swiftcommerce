import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import User from './models/User.js';
import Category from './models/Category.js';
import Product from './models/Product.js';

let mongoMemoryServer;
let databaseReadyPromise;

const sampleCategories = [
  {
    name: 'Women',
    slug: 'women',
    description: 'Everyday essentials and elevated staples for women.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 1,
  },
  {
    name: 'Men',
    slug: 'men',
    description: 'Sharp casualwear, denim, outerwear, and modern basics.',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 2,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    description: 'Bags, footwear, and finishing touches for every outfit.',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
    displayOrder: 3,
  },
];

const sampleProducts = [
  {
    name: 'Structured Wool Blend Coat',
    slug: 'structured-wool-blend-coat',
    description: 'A clean-lined wool blend coat with a relaxed silhouette and soft brushed finish.',
    price: 149.99,
    discount: 15,
    stock: 18,
    category: 'Women',
    isFeatured: true,
    tags: ['coat', 'winter', 'outerwear'],
    thumbnail: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Minimal Cotton Tee',
    slug: 'minimal-cotton-tee',
    description: 'A premium everyday cotton tee with a soft hand feel and relaxed drape.',
    price: 24.99,
    stock: 52,
    category: 'Men',
    isFeatured: true,
    tags: ['tshirt', 'cotton', 'essential'],
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'High Rise Straight Jeans',
    slug: 'high-rise-straight-jeans',
    description: 'Straight-leg denim with subtle stretch and a flattering high-rise cut.',
    price: 69.99,
    discount: 10,
    stock: 34,
    category: 'Women',
    tags: ['jeans', 'denim'],
    thumbnail: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Utility Overshirt',
    slug: 'utility-overshirt',
    description: 'A versatile overshirt with a structured collar and oversized utility pockets.',
    price: 79.99,
    stock: 26,
    category: 'Men',
    tags: ['shirt', 'utility', 'layering'],
    thumbnail: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Leather Crossbody Bag',
    slug: 'leather-crossbody-bag',
    description: 'Compact leather crossbody bag with interior compartments and an adjustable strap.',
    price: 89.99,
    stock: 14,
    category: 'Accessories',
    isFeatured: true,
    tags: ['bag', 'accessories'],
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    ],
  },
  {
    name: 'Classic White Sneakers',
    slug: 'classic-white-sneakers',
    description: 'Low-profile sneakers with cushioned insoles and clean stitched panels.',
    price: 94.99,
    stock: 20,
    category: 'Accessories',
    tags: ['shoes', 'sneakers'],
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    ],
  },
];

async function seedDatabase() {
  const existingUsers = await User.countDocuments();
  const existingCategories = await Category.countDocuments();
  const existingProducts = await Product.countDocuments();

  if (existingUsers === 0) {
    await User.create({
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@swiftcart.local',
      password: 'Admin12345',
      role: 'admin',
    });

    await User.create({
      firstName: 'Demo',
      lastName: 'Shopper',
      email: 'demo@swiftcart.local',
      password: 'Demo12345',
      role: 'user',
    });
  }

  let categoriesByName = new Map();

  if (existingCategories === 0) {
    const createdCategories = await Category.insertMany(sampleCategories);
    categoriesByName = new Map(createdCategories.map((category) => [category.name, category]));
  } else {
    const categories = await Category.find();
    categoriesByName = new Map(categories.map((category) => [category.name, category]));
  }

  if (existingProducts === 0) {
    const adminUser = await User.findOne({ role: 'admin' });
    const products = sampleProducts.map((product, index) => ({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      discount: product.discount || 0,
      stock: product.stock,
      category: categoriesByName.get(product.category)?._id,
      tags: product.tags || [],
      thumbnail: product.thumbnail,
      images: product.images,
      isFeatured: Boolean(product.isFeatured),
      sku: `SWIFT-${String(index + 1).padStart(4, '0')}`,
      createdBy: adminUser?._id,
    }));

    await Product.insertMany(products);
  }
}

async function createMongoConnection() {
  if (process.env.USE_FILE_STORE === 'true') {
    process.env.USING_FILE_STORE = 'true';
    console.log('Using file-backed dev store');
    return;
  }

  const rawUri = process.env.MONGODB_URI?.trim();
  const hasConfiguredUri = Boolean(
    rawUri &&
    !rawUri.includes('YOUR_DB_PASSWORD') &&
    !rawUri.includes('<db_password>')
  );

  let mongoUri = rawUri;

  if (!hasConfiguredUri) {
    if (process.env.USE_IN_MEMORY_MONGO === 'true') {
      mongoMemoryServer = await MongoMemoryServer.create({
        instance: {
          dbName: 'swiftcart-dev',
        },
      });
      mongoUri = mongoMemoryServer.getUri();
      process.env.MONGODB_URI = mongoUri;
      process.env.USING_IN_MEMORY_MONGO = 'true';
      console.log('Using embedded MongoDB for local development');
    } else {
      throw new Error(
        'Invalid MONGODB_URI. Replace the password placeholder in server/ecommerce/.env or enable USE_IN_MEMORY_MONGO=true.'
      );
    }
  }

  await mongoose.connect(mongoUri);
  await seedDatabase();
}

export async function connectDatabase() {
  if (!databaseReadyPromise) {
    databaseReadyPromise = createMongoConnection().catch((error) => {
      databaseReadyPromise = null;
      throw error;
    });
  }

  return databaseReadyPromise;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();

  if (mongoMemoryServer) {
    await mongoMemoryServer.stop();
    mongoMemoryServer = null;
  }
}
