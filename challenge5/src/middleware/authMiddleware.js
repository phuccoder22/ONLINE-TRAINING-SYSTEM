const jwt = require('jsonwebtoken');
const authService = require('../services/authService');
const logger = require('../utils/logger');
require('dotenv').config();

/**
 * Middleware xác thực token (JWT Authentication Middleware)
 * 
 * PHẦN 1: XÁC THỰC DANH TÍNH (AUTHENTICATION)
 * 
 * Ý nghĩa: Đây là "trạm kiểm soát" đầu tiên cho mọi request yêu cầu đăng nhập. 
 * Nó kiểm tra xem người dùng có cung cấp một mã định danh (Token) hợp lệ hay không.
 * 
 * Phạm vi: Áp dụng cho toàn bộ các route "Protected" (cần bảo vệ) trong hệ thống API.
 * 
 * Tại sao đặt ở đây: Đặt làm Middleware giúp tách biệt logic kiểm tra quyền ra khỏi logic xử lý nghiệp vụ (Busines logic). 
 * Giúp code gọn gàng và dễ bảo trì (Principle of Separation of Concerns).
 */
const verifyToken = async (req, res, next) => {
  try {
    // 1. Trích xuất Token từ Authorization Header
    // Theo chuẩn OAuth 2.0, token được gửi kèm trong header: 'Authorization: Bearer <TOKEN>'
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // Trả về 401 Unauthorized nếu không có token hoặc sai định dạng
      return res.status(401).json({
        success: false,
        message: "Access token is invalid or expired",
        errorCode: "INVALID_TOKEN"
      });
    }

    // Lấy phần chuỗi token sau chữ 'Bearer '
    const token = authHeader.split(' ')[1];

    // 2. Kiểm tra danh sách đen (Blacklist) - Bước 4
    // Rationale: Ngay cả khi JWT còn hạn, nếu user đã Logout thì token đó phải bị coi là vô hiệu.
    // Chúng ta sử dụng DB để check tính bền vững (Persistent Check).
    if (await authService.isBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: "Access token is invalid or expired",
        errorCode: "INVALID_TOKEN"
      });
    }

    // 3. Giải mã và kiểm tra chữ ký JWT
    // Sử dụng JWT_SECRET để đảm bảo token này do chính server chúng ta phát hành và chưa bị sửa đổi.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 4. Lưu thông tin đã giải mã vào đối tượng request (req.user)
    // Giúp các controller tiếp theo biết được ai đang thực hiện request (ID, Role, Email).
    req.user = decoded;
    req.token = token;

    // Cho phép request đi tiếp vào route handler hoặc middleware tiếp theo
    next();
  } catch (error) {
    // Ghi log cảnh báo các trường hợp token bị sai, hết hạn hoặc giả mạo
    logger.warn('Auth Failure', { error: error.message, url: req.originalUrl });

    return res.status(401).json({
      success: false,
      message: "Access token is invalid or expired",
      errorCode: "INVALID_TOKEN"
    });
  }
};

/**
 * Factory middleware kiểm tra quyền (Role Guard / RBAC)
 * Bước 5: Kiểm soát quyền theo vai trò
 */
const authorizeRoles = (allowedRoles = []) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Access token is invalid or expired",
        errorCode: "INVALID_TOKEN"
      });
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
      logger.warn('Forbidden Access', { 
        userId: req.user.id, 
        role: req.user.role, 
        required: allowedRoles 
      });

      return res.status(403).json({
        success: false,
        message: "Đã đăng nhập nhưng không đủ quyền",
        errorCode: "FORBIDDEN"
      });
    }

    next();
  };
};

module.exports = {
  verifyToken,
  authorizeRoles
};
