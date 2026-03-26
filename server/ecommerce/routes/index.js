import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import Department from '../models/Department.js';

const router = express.Router();

// ============ INFO & DASHBOARD ============

// API Health check
router.get(
  '/health',
  asyncHandler(async (req, res) => {
    const productCount = await Product.countDocuments();
    const categoryCount = await Category.countDocuments();

    res.json({
      success: true,
      message: 'API is healthy',
      status: 'active',
      data: {
        products: productCount,
        categories: categoryCount,
        timestamp: new Date().toISOString(),
      },
    });
  })
);

// Get dashboard stats (admin only)
router.get(
  '/admin/stats',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const productCount = await Product.countDocuments();
    const categoryCount = await Category.countDocuments();
    const activeProducts = await Product.countDocuments({ isActive: true });

    res.json({
      success: true,
      data: {
        totalProducts: productCount,
        activeProducts,
        totalCategories: categoryCount,
        lastUpdated: new Date().toISOString(),
      },
    });
  })
);

// ============ PUBLIC ENDPOINTS ============

// Get search results
router.get(
  '/search',
  asyncHandler(async (req, res) => {
    const { q, limit = 10 } = req.query;

    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Search query is required',
      });
    }

    const products = await Product.find(
      { $text: { $search: q }, isActive: true },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(parseInt(limit))
      .populate('category');

    res.json({
      success: true,
      data: products,
    });
  })
);

// Get featured products
router.get(
  '/featured',
  asyncHandler(async (req, res) => {
    const products = await Product.find({ isActive: true, isFeatured: true })
      .populate('category')
      .limit(8)
      .sort('-createdAt');

    res.json({
      success: true,
      data: products,
    });
  })
);

// Get bestsellers (most viewed products)
router.get(
  '/bestsellers',
  asyncHandler(async (req, res) => {
    const products = await Product.find({ isActive: true })
      .populate('category')
      .sort('-viewCount')
      .limit(8);

    res.json({
      success: true,
      data: products,
    });
  })
);

export default router;

