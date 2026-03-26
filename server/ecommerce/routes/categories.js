import express from 'express';
import { validate, validateCategory } from '../middleware/validation.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import Category from '../models/Category.js';

const router = express.Router();

// Get all categories
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const categories = await Category.find({ isActive: true })
      .populate('parentCategory')
      .sort('displayOrder');

    res.json({
      success: true,
      data: categories,
    });
  })
);

// Get category by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id)
      .populate('parentCategory');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    res.json({
      success: true,
      data: category,
    });
  })
);

// ============ ADMIN ROUTES ============

// Create category
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateCategory,
  validate,
  asyncHandler(async (req, res) => {
    const { name, description, image, parentCategory } = req.body;

    const category = new Category({
      name,
      description,
      image,
      parentCategory: parentCategory || null,
    });

    await category.save();

    res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  })
);

// Update category
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    Object.keys(req.body).forEach(key => {
      category[key] = req.body[key];
    });

    await category.save();

    res.json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  })
);

// Delete category
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  })
);

export default router;
