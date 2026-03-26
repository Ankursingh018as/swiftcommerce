import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticate);
router.use(authorize('admin'));

// ============ DASHBOARD STATS ============

router.get(
  '/stats',
  asyncHandler(async (req, res) => {
    const totalProducts = await Product.countDocuments();
    const totalCategories = await Category.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });
    const totalUsers = await User.countDocuments();
    const adminUsers = await User.countDocuments({ role: 'admin' });

    res.json({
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

// ============ USER MANAGEMENT ============

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const users = await User.find()
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await User.countDocuments();

    res.json({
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

    res.json({
      success: true,
      message: 'User role updated',
      data: user,
    });
  })
);

// ============ PRODUCT MANAGEMENT ============

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 20, search } = req.query;
    const skip = (page - 1) * limit;

    const filter = search ? { name: { $regex: search, $options: 'i' } } : {};

    const products = await Product.find(filter)
      .populate('category')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Product.countDocuments(filter);

    res.json({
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
    const { isFeatured } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isFeatured },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Product featured status updated',
      data: product,
    });
  })
);

router.patch(
  '/products/:id/status',
  asyncHandler(async (req, res) => {
    const { isActive } = req.body;

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { isActive },
      { new: true }
    );

    res.json({
      success: true,
      message: 'Product status updated',
      data: product,
    });
  })
);

// ============ CATEGORY MANAGEMENT ============

router.get(
  '/categories',
  asyncHandler(async (req, res) => {
    const categories = await Category.find()
      .populate('parentCategory')
      .sort('displayOrder');

    res.json({
      success: true,
      data: categories,
    });
  })
);

export default router;
