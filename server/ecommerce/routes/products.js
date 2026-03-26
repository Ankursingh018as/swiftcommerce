import express from 'express';
import { validate, validateProduct, validateProductUpdate, validatePagination, validateMongoId } from '../middleware/validation.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import Product from '../models/Product.js';

const router = express.Router();

// ============ PUBLIC ROUTES ============

// Get all products with pagination, filtering, and sorting
router.get(
  '/',
  validatePagination,
  validate,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 12, sort = '-createdAt', category, search, minPrice, maxPrice, rating } = req.query;

    // Build filter
    const filter = { isActive: true };

    if (category) {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }

    if (rating) {
      filter.rating = { $gte: parseFloat(rating) };
    }

    const skip = (page - 1) * limit;

    // Get total count for pagination
    const total = await Product.countDocuments(filter);

    // Get products
    const products = await Product.find(filter)
      .populate('category')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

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

// Get single product by ID
router.get(
  '/:id',
  validateMongoId,
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
      .populate('category')
      .populate('variants')
      .populate('reviews.userId', 'firstName lastName profileImage');

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Increment view count
    await product.incrementViewCount();

    res.json({
      success: true,
      data: product,
    });
  })
);

// Get featured products
router.get(
  '/featured/list',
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

// ============ AUTHENTICATED ROUTES ============

// Add review to product
router.post(
  '/:id/reviews',
  authenticate,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    const review = {
      userId: req.user.userId,
      userName: req.user.fullName,
      rating,
      comment,
    };

    await product.addReview(review);

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: product,
    });
  })
);

// ============ ADMIN ROUTES ============

// Create product
router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateProduct,
  validate,
  asyncHandler(async (req, res) => {
    const { name, description, price, category, stock, discount, images, thumbnail, tags } = req.body;

    const product = new Product({
      name,
      description,
      price,
      category,
      stock,
      discount,
      images,
      thumbnail,
      tags,
      createdBy: req.user.userId,
    });

    await product.save();

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  })
);

// Update product
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validateMongoId,
  validateProductUpdate,
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    // Update fields
    Object.keys(req.body).forEach(key => {
      product[key] = req.body[key];
    });

    await product.save();

    res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  })
);

// Delete product
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validateMongoId,
  validate,
  asyncHandler(async (req, res) => {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  })
);

export default router;
