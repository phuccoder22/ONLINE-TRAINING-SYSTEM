const express = require('express');
const router = express.Router();
const {
  register,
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
