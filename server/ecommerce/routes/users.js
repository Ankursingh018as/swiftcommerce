import express from 'express';

import { asyncHandler } from '../middleware/errorHandler.js';
import { authenticate, generateToken } from '../middleware/auth.js';
import { validate, validateUserRegister, validateUserLogin } from '../middleware/validation.js';
import User from '../models/User.js';
import {
  createUser,
  findUserByEmail,
  findUserById,
  markUserLogin,
  verifyUserPassword,
} from '../devStore.js';

const router = express.Router();
const useFileStore = process.env.USE_FILE_STORE === 'true';

router.post(
  '/register',
  validateUserRegister,
  validate,
  asyncHandler(async (req, res) => {
    const { email, password, firstName, lastName } = req.body;

    if (useFileStore) {
      const existingUser = await findUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists',
        });
      }

      const user = await createUser({ email, password, firstName, lastName });
      const token = generateToken(user._id, user.role);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user,
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists',
      });
    }

    const user = new User({
      email,
      password,
      firstName,
      lastName,
    });

    await user.save();
    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      token,
      user: user.toJSON(),
    });
  })
);

router.post(
  '/login',
  validateUserLogin,
  validate,
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (useFileStore) {
      const storedUser = await findUserByEmail(email);

      if (!storedUser || !(await verifyUserPassword(storedUser, password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials',
        });
      }

      const user = await markUserLogin(storedUser._id);
      const token = generateToken(user._id, user.role);

      return res.json({
        success: true,
        message: 'Login successful',
        token,
        user,
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = generateToken(user._id, user.role);

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: user.toJSON(),
    });
  })
);

router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      const user = await findUserById(req.user.userId);

      return res.json({
        success: true,
        data: user,
      });
    }

    const user = await User.findById(req.user.userId);

    return res.json({
      success: true,
      data: user,
    });
  })
);

router.put(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Profile updates are not yet enabled in file-store mode',
      });
    }

    const { firstName, lastName, phone, address } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { firstName, lastName, phone, address },
      { new: true, runValidators: true }
    );

    return res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  })
);

router.post(
  '/change-password',
  authenticate,
  asyncHandler(async (req, res) => {
    if (useFileStore) {
      return res.status(501).json({
        success: false,
        message: 'Password changes are not yet enabled in file-store mode',
      });
    }

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user.userId).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    user.password = newPassword;
    await user.save();

    return res.json({
      success: true,
      message: 'Password changed successfully',
    });
  })
);

export default router;
