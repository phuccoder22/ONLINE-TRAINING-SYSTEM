const logger = require('../utils/logger');

/**
 * Middleware xử lý lỗi tập trung (Global Error Handler)
 * Bước 6: Chuẩn hóa mọi phản hồi lỗi và ghi log lỗi hệ thống.
 * 
 * Ý nghĩa: Đảm bảo server không bị crash và không rò rỉ thông tin nhạy cảm.
 * Phạm vi: Toàn bộ ứng dụng.
 * Lý do: Tập trung logic xử lý lỗi tại một nơi duy nhất để dễ quản lý và bảo trì.
 */
const errorHandler = (err, req, res, next) => {
  // Ghi log lỗi vào file (error.log) thông qua Winston
  logger.error('Unhandled Error', {
    message: err.message,
    stack: err.stack,
    url: req.originalUrl,
    method: req.method,
    ip: req.ip
  });

  // Xác định mã trạng thái (default là 500)
  const statusCode = err.statusCode || 500;
  
  // Trả về phản hồi JSON chuẩn
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal Server Error" : err.message,
    errorCode: err.errorCode || "SERVER_ERROR"
  });
};

module.exports = errorHandler;
