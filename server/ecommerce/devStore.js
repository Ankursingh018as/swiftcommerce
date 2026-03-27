import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import bcryptjs from 'bcryptjs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storePath = path.join(__dirname, 'data', 'dev-store.json');

const seededCategories = [
  {
    _id: '65f000000000000000000001',
    name: 'Women',
    slug: 'women',
    description: 'Everyday essentials and elevated staples for women.',
    image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 1,
  },
  {
    _id: '65f000000000000000000002',
    name: 'Men',
    slug: 'men',
    description: 'Sharp casualwear, denim, outerwear, and modern basics.',
    image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 2,
  },
  {
    _id: '65f000000000000000000003',
    name: 'Accessories',
    slug: 'accessories',
    description: 'Bags, footwear, and finishing touches for every outfit.',
    image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
    isActive: true,
    displayOrder: 3,
  },
];

const seededProducts = [
  {
    _id: '65f100000000000000000001',
    name: 'Structured Wool Blend Coat',
    slug: 'structured-wool-blend-coat',
    description: 'A clean-lined wool blend coat with a relaxed silhouette and soft brushed finish.',
    price: 149.99,
    discount: 15,
    stock: 18,
    category: '65f000000000000000000001',
    tags: ['coat', 'winter', 'outerwear'],
    thumbnail: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
    images: [
      'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80',
    ],
    rating: 4.8,
    reviews: [],
    isActive: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2026-03-20T10:00:00.000Z',
    updatedAt: '2026-03-20T10:00:00.000Z',
  },
  {
    _id: '65f100000000000000000002',
    name: 'Minimal Cotton Tee',
    slug: 'minimal-cotton-tee',
    description: 'A premium everyday cotton tee with a soft hand feel and relaxed drape.',
    price: 24.99,
    discount: 0,
    stock: 52,
    category: '65f000000000000000000002',
    tags: ['tshirt', 'cotton', 'essential'],
    thumbnail: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80',
    images: ['https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1200&q=80'],
    rating: 4.4,
    reviews: [],
    isActive: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2026-03-21T10:00:00.000Z',
    updatedAt: '2026-03-21T10:00:00.000Z',
  },
  {
    _id: '65f100000000000000000003',
    name: 'High Rise Straight Jeans',
    slug: 'high-rise-straight-jeans',
    description: 'Straight-leg denim with subtle stretch and a flattering high-rise cut.',
    price: 69.99,
    discount: 10,
    stock: 34,
    category: '65f000000000000000000001',
    tags: ['jeans', 'denim'],
    thumbnail: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=80',
    images: ['https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=1200&q=80'],
    rating: 4.6,
    reviews: [],
    isActive: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2026-03-22T10:00:00.000Z',
    updatedAt: '2026-03-22T10:00:00.000Z',
  },
  {
    _id: '65f100000000000000000004',
    name: 'Utility Overshirt',
    slug: 'utility-overshirt',
    description: 'A versatile overshirt with a structured collar and oversized utility pockets.',
    price: 79.99,
    discount: 0,
    stock: 26,
    category: '65f000000000000000000002',
    tags: ['shirt', 'utility', 'layering'],
    thumbnail: 'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80',
    images: ['https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1200&q=80'],
    rating: 4.2,
    reviews: [],
    isActive: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2026-03-23T10:00:00.000Z',
    updatedAt: '2026-03-23T10:00:00.000Z',
  },
  {
    _id: '65f100000000000000000005',
    name: 'Leather Crossbody Bag',
    slug: 'leather-crossbody-bag',
    description: 'Compact leather crossbody bag with interior compartments and an adjustable strap.',
    price: 89.99,
    discount: 0,
    stock: 14,
    category: '65f000000000000000000003',
    tags: ['bag', 'accessories'],
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80'],
    rating: 4.7,
    reviews: [],
    isActive: true,
    isFeatured: true,
    viewCount: 0,
    createdAt: '2026-03-24T10:00:00.000Z',
    updatedAt: '2026-03-24T10:00:00.000Z',
  },
  {
    _id: '65f100000000000000000006',
    name: 'Classic White Sneakers',
    slug: 'classic-white-sneakers',
    description: 'Low-profile sneakers with cushioned insoles and clean stitched panels.',
    price: 94.99,
    discount: 0,
    stock: 20,
    category: '65f000000000000000000003',
    tags: ['shoes', 'sneakers'],
    thumbnail: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80'],
    rating: 4.3,
    reviews: [],
    isActive: true,
    isFeatured: false,
    viewCount: 0,
    createdAt: '2026-03-25T10:00:00.000Z',
    updatedAt: '2026-03-25T10:00:00.000Z',
  },
];

async function seedUsers() {
  return [
    {
      _id: '65f200000000000000000001',
      firstName: 'Admin',
      lastName: 'User',
      email: 'admin@swiftcart.local',
      passwordHash: await bcryptjs.hash('Admin12345', 10),
      role: 'admin',
      isActive: true,
      createdAt: '2026-03-20T10:00:00.000Z',
      updatedAt: '2026-03-20T10:00:00.000Z',
      lastLogin: null,
    },
    {
      _id: '65f200000000000000000002',
      firstName: 'Demo',
      lastName: 'Shopper',
      email: 'demo@swiftcart.local',
      passwordHash: await bcryptjs.hash('Demo12345', 10),
      role: 'user',
      isActive: true,
      createdAt: '2026-03-20T10:00:00.000Z',
      updatedAt: '2026-03-20T10:00:00.000Z',
      lastLogin: null,
    },
  ];
}

function publicUser(user) {
  if (!user) {
    return null;
  }

  const { passwordHash, ...rest } = user;
  return {
    ...rest,
    fullName: `${user.firstName} ${user.lastName}`,
  };
}

function hydrateProduct(product, categories) {
  const category = categories.find((item) => item._id === product.category) || null;

  return {
    ...product,
    category,
    discountedPrice:
      product.discount > 0
        ? Number((product.price - product.price * (product.discount / 100)).toFixed(2))
        : product.price,
  };
}

function sortItems(items, sort = '-createdAt') {
  const direction = sort.startsWith('-') ? -1 : 1;
  const field = sort.replace(/^-/, '');

  return [...items].sort((a, b) => {
    if (a[field] < b[field]) {
      return -1 * direction;
    }
    if (a[field] > b[field]) {
      return 1 * direction;
    }
    return 0;
  });
}

async function ensureStore() {
  try {
    await fs.access(storePath);
  } catch {
    await fs.mkdir(path.dirname(storePath), { recursive: true });
    const users = await seedUsers();
    const store = {
      users,
      categories: seededCategories,
      products: seededProducts,
    };
    await fs.writeFile(storePath, JSON.stringify(store, null, 2));
  }
}

async function readStore() {
  await ensureStore();
  const content = await fs.readFile(storePath, 'utf8');
  return JSON.parse(content);
}

async function writeStore(store) {
  await fs.writeFile(storePath, JSON.stringify(store, null, 2));
}

export async function listCategories() {
  const store = await readStore();
  return [...store.categories].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getCategoryById(id) {
  const store = await readStore();
  return store.categories.find((category) => category._id === id) || null;
}

export async function listProducts(params = {}) {
  const {
    page = 1,
    limit = 12,
    sort = '-createdAt',
    category,
    search,
    minPrice,
    maxPrice,
    rating,
    includeInactive = false,
  } = params;
  const store = await readStore();

  let products = store.products.filter((product) => includeInactive || product.isActive);

  if (category) {
    products = products.filter((product) => product.category === category);
  }

  if (search) {
    const normalizedSearch = String(search).toLowerCase();
    products = products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedSearch) ||
        product.description.toLowerCase().includes(normalizedSearch)
    );
  }

  if (minPrice) {
    products = products.filter((product) => product.price >= Number(minPrice));
  }

  if (maxPrice) {
    products = products.filter((product) => product.price <= Number(maxPrice));
  }

  if (rating) {
    products = products.filter((product) => product.rating >= Number(rating));
  }

  products = sortItems(products, sort);
  const total = products.length;
  const numericPage = Number(page);
  const numericLimit = Number(limit);
  const pagedProducts = products.slice((numericPage - 1) * numericLimit, numericPage * numericLimit);

  return {
    data: pagedProducts.map((product) => hydrateProduct(product, store.categories)),
    pagination: {
      total,
      page: numericPage,
      limit: numericLimit,
      pages: Math.ceil(total / numericLimit),
    },
  };
}

export async function getProductById(id) {
  const store = await readStore();
  const product = store.products.find((item) => item._id === id);

  if (!product) {
    return null;
  }

  product.viewCount += 1;
  product.updatedAt = new Date().toISOString();
  await writeStore(store);

  return hydrateProduct(product, store.categories);
}

export async function listUsers() {
  const store = await readStore();
  return sortItems(store.users, '-createdAt').map(publicUser);
}

export async function findUserByEmail(email) {
  const store = await readStore();
  return store.users.find((user) => user.email.toLowerCase() === String(email).toLowerCase()) || null;
}

export async function findUserById(id) {
  const store = await readStore();
  const user = store.users.find((item) => item._id === id);
  return publicUser(user);
}

export async function createUser({ firstName, lastName, email, password, role = 'user' }) {
  const store = await readStore();

  const user = {
    _id: crypto.randomBytes(12).toString('hex'),
    firstName,
    lastName,
    email: email.toLowerCase(),
    passwordHash: await bcryptjs.hash(password, 10),
    role,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    lastLogin: null,
  };

  store.users.push(user);
  await writeStore(store);
  return publicUser(user);
}

export async function verifyUserPassword(user, password) {
  return bcryptjs.compare(password, user.passwordHash);
}

export async function markUserLogin(userId) {
  const store = await readStore();
  const user = store.users.find((item) => item._id === userId);

  if (!user) {
    return null;
  }

  user.lastLogin = new Date().toISOString();
  user.updatedAt = new Date().toISOString();
  await writeStore(store);
  return publicUser(user);
}

export async function getAdminStats() {
  const store = await readStore();
  return {
    totalProducts: store.products.length,
    activeProducts: store.products.filter((product) => product.isActive).length,
    totalCategories: store.categories.length,
    totalUsers: store.users.length,
    adminUsers: store.users.filter((user) => user.role === 'admin').length,
    lastUpdated: new Date().toISOString(),
  };
}
