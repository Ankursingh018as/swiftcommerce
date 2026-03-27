import express from 'express';

import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';
import { getAdminStats, listProducts, listUsers, listCategories } from '../devStore.js';

const router = express.Router();
const useFileStore = process.env.USE_FILE_STORE === 'true';

router.use(authenticate);
router.use(authorize('admin'));

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.json({
        success: true,
        data: await getAdminStats(),
      });
    }

    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: 'admin' });

    return res.json({
      success: true,
      data: {
        totalProducts,
        activeProducts,
        totalCategories,
        totalUsers,
        adminUsers,
        lastUpdated: new Date().toISOString(),
      },
    });
  })
);

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const users = await listUsers();
      return res.json({
        success: true,
        data: users,
        pagination: {
          total: users.length,
          page: 1,
          limit: users.length,
          pages: 1,
        },
      });
    }

    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await User.countDocuments();

    return res.json({
      success: true,
      data: users,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  })
);

router.patch(
  '/users/:id/role',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Role updates are not yet enabled in file-store mode',
      });
    }

    const { role } = req.body;

    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'User role updated',
      data: user,
    });
  })
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const result = await listProducts({ limit: 100, includeInactive: true });
      return res.json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    }

    const { page = 1, limit = 20, search } = req.query;
    const skip = (page - 1) * limit;
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

    const products = await Product.find(filter)
      .populate('category')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Product.countDocuments(filter);

    return res.json({
      success: true,
      data: products,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  })
);

router.patch(
  '/products/:id/featured',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Featured toggles are not yet enabled in file-store mode',
      });
    }

    const { isFeatured } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isFeatured },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'Product featured status updated',
      data: product,
    });
  })
);

router.patch(
  '/products/:id/status',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Status toggles are not yet enabled in file-store mode',
      });
    }

    const { isActive } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    return res.json({
      success: true,
      message: 'Product status updated',
      data: product,
    });
  })
);

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.json({
        success: true,
        data: await listCategories(),
      });
    }

    const categories = await Category.find()
      .populate('parentCategory')
      .sort('displayOrder');

    return res.json({
      success: true,
      data: categories,
    });
  })
);

export default router;
