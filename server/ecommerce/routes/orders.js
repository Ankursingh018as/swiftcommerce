import express from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Placeholder for orders route
// This will be expanded with full order management functionality

router.get(
  '/',
  asyncHandler(async (req, res) => {
    res.json({
      success: true,
      message: 'Orders endpoint - coming soon',
    });
  })
);

export default router;
