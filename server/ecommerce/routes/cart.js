import express from 'express';
import { authenticate } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { validate, validateCartItem } from '../middleware/validation.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const router = express.Router();

// Get user's cart
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    let cart = await Cart.findOne({ userId: req.user.userId }).populate('items.productId');

    if (!cart) {
      cart = new Cart({ userId: req.user.userId });
      await cart.save();
    }

    res.json({
      success: true,
      data: cart,
    });
  })
);

// Add item to cart
router.post(
  '/items',
  authenticate,
  validateCartItem,
  validate,
  asyncHandler(async (req, res) => {
    const { productId, variantId, quantity, price } = req.body;

    // Verify product exists and is in stock
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found',
      });
    }

    if (!product.isInStock(quantity)) {
      return res.status(400).json({
        success: false,
        message: 'Insufficient stock',
      });
    }

    let cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      cart = new Cart({ userId: req.user.userId });
    }

    const item = {
      productId,
      variantId,
      quantity,
      price: price || product.discountedPrice,
    };

    cart.addItem(item);
    await cart.save();

    res.status(201).json({
      success: true,
      message: 'Item added to cart',
      data: cart,
    });
  })
);

// Update cart item quantity
router.patch(
  '/items/:productId',
  authenticate,
  asyncHandler(async (req, res) => {
    const { quantity, variantId } = req.body;

    const cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    const item = cart.items.find(
      (i) => i.productId.toString() === req.params.productId &&
               i.variantId?.toString() === variantId?.toString()
    );

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart',
      });
    }

    item.quantity = quantity;
    cart.calculateTotals();
    await cart.save();

    res.json({
      success: true,
      message: 'Cart item updated',
      data: cart,
    });
  })
);

// Remove item from cart
router.delete(
  '/items/:productId',
  authenticate,
  asyncHandler(async (req, res) => {
    const { variantId } = req.query;

    const cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    cart.removeItem(req.params.productId, variantId);
    await cart.save();

    res.json({
      success: true,
      message: 'Item removed from cart',
      data: cart,
    });
  })
);

// Clear cart
router.delete(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ userId: req.user.userId });

    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found',
      });
    }

    cart.clear();
    await cart.save();

    res.json({
      success: true,
      message: 'Cart cleared',
      data: cart,
    });
  })
);

export default router;
