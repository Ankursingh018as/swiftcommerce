import express from 'express';

import { validate, validatePagination, validateMongoId, validateProduct, validateProductUpdate } from '../middleware/validation.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import Product from '../models/Product.js';
import { getProductById, listProducts } from '../devStore.js';

const router = express.Router();
const useFileStore = process.env.USE_FILE_STORE === 'true';

router.get(
  '/',
  validatePagination,
  validate,
  asyncHandler(async (req, res) => {
    const { page = 1, limit = 12, sort = '-createdAt', category, search, minPrice, maxPrice, rating } = req.query;

    if (useFileStore) {
      const result = await listProducts({
        page,
        limit,
        sort,
        category,
        search,
        minPrice,
        maxPrice,
        rating,
      });

      return res.json({
        success: true,
        data: result.data,
        pagination: result.pagination,
      });
    }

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
    const total = await Product.countDocuments(filter);
    const products = await Product.find(filter)
      .populate('category')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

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

router.get(
  '/:id',
  validateMongoId,
  validate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const product = await getProductById(req.params.id);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found',
        });
      }

      return res.json({
        success: true,
        data: product,
      });
    }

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

    await product.incrementViewCount();

    return res.json({
      success: true,
      data: product,
    });
  })
);

router.get(
  '/featured/list',
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const result = await listProducts({ limit: 100 });
      return res.json({
        success: true,
        data: result.data.filter((product) => product.isFeatured).slice(0, 8),
      });
    }

    const products = await Product.find({ isActive: true, isFeatured: true })
      .populate('category')
      .limit(8)
      .sort('-createdAt');

    return res.json({
      success: true,
      data: products,
    });
  })
);

router.post(
  '/:id/reviews',
  authenticate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Reviews are not yet enabled in file-store mode',
      });
    }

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

    return res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: product,
    });
  })
);

router.post(
  '/',
  authenticate,
  authorize('admin'),
  validateProduct,
  validate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Product creation is not yet enabled in file-store mode',
      });
    }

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

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  })
);

router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  validateMongoId,
  validateProductUpdate,
  validate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Product updates are not yet enabled in file-store mode',
      });
    }

    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    Object.keys(req.body).forEach((key) => {
      product[key] = req.body[key];
    });

    await product.save();

    return res.json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  })
);

router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  validateMongoId,
  validate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Product deletion is not yet enabled in file-store mode',
      });
    }

    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    return res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  })
);

export default router;
