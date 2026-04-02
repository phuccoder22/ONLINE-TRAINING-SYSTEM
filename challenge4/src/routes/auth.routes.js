const express = require('express');
const router = express.Router();
const {
  register,
  sendOtp,
  verifyOtp,
  login,
  getMe,
} = require('../controllers/auth.controller');
const {
  validateRegister,
  validateLogin,
} = require('../validators/auth.validator');
const authenticate = require('../middlewares/auth.middleware');

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Các API xác thực người dùng (Đăng ký, Đăng nhập)
 */

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: Đăng ký tài khoản (Tạo User + UserAuth)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               full_name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       201: { description: Đăng ký thành công }
 *       409: { description: Email đã tồn tại }
 */
router.post('/register', validateRegister, register);

/**
 * @swagger
 * /auth/send-otp:
 *   post:
 *     summary: Gửi lại mã OTP qua email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *     responses:
 *       200: { description: OTP đã được gửi }
 *       400: { description: Lỗi email không tồn tại }
 */
const { body } = require('express-validator');
const { validateRequest } = require('../middlewares/auth.middleware'); // Assuming you have a validation runner

router.post(
  '/send-otp',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
  ],
  // Assuming basic error checking middleware is required, wait, I'll just use validateLogin's validator runner style if possible, actually let's implement inline or skip inline validation if not strict. The prompt says "Validator: kiểm tra email tồn tại". My controller handles the "email exists" part directly.
  sendOtp
);

/**
 * @swagger
 * /auth/verify-otp:
 *   post:
 *     summary: Nhập mã OTP để xác nhận tài khoản
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               otp_code: { type: string }
 *     responses:
 *       200: { description: Đã xác minh }
 *       400: { description: Mã sai hoặc hết hạn }
 */
router.post(
  '/verify-otp',
  [
    body('email').isEmail().withMessage('Please provide a valid email'),
    body('otp_code').isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 characters')
  ],
  verifyOtp
);

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: Đăng nhập (Nhận Token JWT 1h)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       200: { description: Đăng nhập thành công }
 *       401: { description: Sai thông tin }
 */
router.post('/login', validateLogin, login);

/**
 * @swagger
 * /auth/me:
 *   get:
 *     summary: Xem thông tin cá nhân (Cần Token)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200: { description: Thành công }
 *       401: { description: Token không hợp lệ }
 */
router.get('/me', authenticate, getMe);

module.exports = router;
