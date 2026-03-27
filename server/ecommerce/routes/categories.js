import express from 'express';

import { validate, validateCategory } from '../middleware/validation.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import Category from '../models/Category.js';
import { getCategoryById, listCategories } from '../devStore.js';

const router = express.Router();
const useFileStore = process.env.USE_FILE_STORE === 'true';

router.get(
  '/',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.json({
        success: true,
        data: await listCategories(),
      });
    }

    const categories = await Category.find({ isActive: true })
      .populate('parentCategory')
      .sort('displayOrder');

    return res.json({
      success: true,
      data: categories,
    });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const category = await getCategoryById(req.params.id);

      if (!category) {
        return res.status(404).json({
          success: false,
          message: 'Category not found',
        });
      }

      return res.json({
        success: true,
        data: category,
      });
    }

    const category = await Category.findById(req.params.id)
      .populate('parentCategory');

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    return res.json({
      success: true,
      data: category,
    });
  })
);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateCategory,
  validate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Category creation is not yet enabled in file-store mode',
      });
    }

    const { name, description, image, parentCategory } = req.body;

    const category = new Category({
      name,
      description,
      image,
      parentCategory: parentCategory || null,
    });

    await category.save();

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  })
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Category updates are not yet enabled in file-store mode',
      });
    }

    const category = await Category.findById(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    Object.keys(req.body).forEach((key) => {
      category[key] = req.body[key];
    });

    await category.save();

    return res.json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  })
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Category deletion is not yet enabled in file-store mode',
      });
    }

    const category = await Category.findByIdAndDelete(req.params.id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: 'Category not found',
      });
    }

    return res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  })
);

export default router;
