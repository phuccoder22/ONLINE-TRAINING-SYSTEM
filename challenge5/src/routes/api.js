/**
 * API Routes - Tầng giao tiếp (Presentation Layer)
 * 
 * Ý nghĩa: Đây là nơi định nghĩa các "cửa ngõ" để thế giới bên ngoài (Frontend, Mobile app) 
 * tương tác với hệ thống.
 * 
 * Phạm vi: Định nghĩa endpoint, phương thức (GET, POST) và liên kết với Service tương ứng.
 * 
 * Tại sao cấu trúc như vậy: 
 * 1. Tập trung hóa: Giúp dễ dàng quản lý URLs và bảo mật.
 * 2. Swagger Integration: Tích hợp sẵn tài liệu API giúp người dùng sau dễ dàng sử dụng và test.
 */
const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *         email:
 *           type: string
 *         role:
 *           type: string
 *     AuthRequest:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           example: user@example.com
 *         password:
 *           type: string
 *           format: password
 *           example: password123
 *         role:
 *           type: string
 *           enum: [user, admin]
 *           default: user
 */

/**
 * @swagger
 * /api/register:
 *   post:
 *     summary: "Bước 2: Đăng ký người dùng mới"
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AuthRequest'
 *     responses:
 *       201:
 *         description: Đăng ký thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/User'
 */
router.post('/register', async (req, res, next) => {
  try {
    const data = await authService.register(req.body);
    res.status(201).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/login:
 *   post:
 *     summary: "Bước 2: Đăng nhập & Tạo JWT"
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 */
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    res.json({
      success: true,
      ...result
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      message: error.message,
      errorCode: "INVALID_CREDENTIALS"
    });
  }
});

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: "Bước 3: API Profile (Protected Route)"
 *     tags: [User]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lấy thông tin thành công
 */
router.get('/profile', verifyToken, (req, res) => {
  res.json({
    success: true,
    data: {
      id: req.user.id,
      email: req.user.email,
      role: req.user.role
    }
  });
});

/**
 * @swagger
 * /api/logout:
 *   post:
 *     summary: "Bước 4: Đăng xuất (Vô hiệu hóa token)"
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đăng xuất thành công
 */
router.post('/logout', verifyToken, async (req, res, next) => {
  try {
    await authService.addToBlacklist(req.token);
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/admin-only:
 *   get:
 *     summary: "Bước 5: Kiểm tra quyền Admin (RBAC)"
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Quyền Admin hợp lệ
 */
router.get('/admin-only', verifyToken, authorizeRoles(['admin']), (req, res) => {
  res.json({
    success: true,
    message: "Welcome Admin! You have full access."
  });
});

module.exports = router;
