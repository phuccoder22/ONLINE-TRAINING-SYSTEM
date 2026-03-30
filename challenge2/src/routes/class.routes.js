const express = require('express');
const router = express.Router();
const {
  getAllClasses,
  getClassById,
  createClassHandler,
  updateClassHandler,
  deleteClassHandler,
} = require('../controllers/class.controller');

/**
 * @swagger
 * tags:
 *   name: Classes
 *   description: API quản lý Classes (thuộc về một Course)
 */

/**
 * @swagger
 * /api/classes:
 *   get:
 *     summary: Lấy danh sách tất cả Classes
 *     tags: [Classes]
 *     responses:
 *       200:
 *         description: Danh sách classes trả về thành công
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Class'
 *       500:
 *         description: Lỗi server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/', getAllClasses);

/**
 * @swagger
 * /api/classes/{id}:
 *   get:
 *     summary: Lấy Class theo ID
 *     tags: [Classes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của Class cần tìm
 *         example: b2c3d4e5-f6a7-8901-bcde-f12345678901
 *     responses:
 *       200:
 *         description: Class tìm thấy
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Class'
 *       404:
 *         description: Không tìm thấy Class
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get('/:id', getClassById);

/**
 * @swagger
 * /api/classes:
 *   post:
 *     summary: Tạo Class mới
 *     tags: [Classes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateClassRequest'
 *           example:
 *             name: Class A - Morning
 *             courseId: a1b2c3d4-e5f6-7890-abcd-ef1234567890
 *             startDate: "2024-01-15"
 *             endDate: "2024-06-15"
 *     responses:
 *       201:
 *         description: Class tạo thành công
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Class'
 *       400:
 *         description: Dữ liệu không hợp lệ (validation failed)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *             example:
 *               status: error
 *               message: Validation failed
 *               violations:
 *                 - field: courseId
 *                   message: "Course with id 'xxx' does not exist"
 *                 - field: endDate
 *                   message: endDate must be after startDate
 *       500:
 *         description: Lỗi server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post('/', createClassHandler);

/**
 * @swagger
 * /api/classes/{id}:
 *   put:
 *     summary: Cập nhật Class theo ID (partial update)
 *     tags: [Classes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của Class cần cập nhật
 *         example: b2c3d4e5-f6a7-8901-bcde-f12345678901
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateClassRequest'
 *           example:
 *             name: Class B - Evening
 *             endDate: "2024-07-01"
 *     responses:
 *       200:
 *         description: Class cập nhật thành công
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Class'
 *       400:
 *         description: Dữ liệu không hợp lệ
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Không tìm thấy Class
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.put('/:id', updateClassHandler);

/**
 * @swagger
 * /api/classes/{id}:
 *   delete:
 *     summary: Xoá Class theo ID
 *     tags: [Classes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID của Class cần xoá
 *         example: b2c3d4e5-f6a7-8901-bcde-f12345678901
 *     responses:
 *       200:
 *         description: Class xoá thành công
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/Class'
 *       404:
 *         description: Không tìm thấy Class
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Lỗi server
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete('/:id', deleteClassHandler);

module.exports = router;
