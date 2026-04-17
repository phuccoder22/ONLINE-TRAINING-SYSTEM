/**
 * Logger Utility - Hệ thống ghi nhật ký ứng dụng.
 * 
 * PHẦN 6: LOGGING (WINSTON)
 * 
 * Ý nghĩa: Ghi lại mọi hoạt động của hệ thống, từ các sự kiện thông thường (Info) 
 * đến các lỗi nghiêm trọng (Error). Đây là "hộp đen" của ứng dụng.
 * 
 * Phạm vi: Được sử dụng toàn cầu trong ứng dụng (Middleware, Service, Controller).
 * 
 * Tại sao sử dụng Winston:
 * 1. Multi-transport: Có thể ghi log ra nhiều nơi cùng lúc (Console, File, Database).
 * 2. Log Levels: Phân loại lỗi theo mức độ nghiêm trọng (Error > Warn > Info).
 * 3. Structured Logging: Ghi log dưới dạng JSON giúp dễ dàng phân tích bằng các công cụ như ELK hoặc Splunk.
 */
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.errors({ stack: true }), // Ghi lại stack trace nếu có lỗi
    winston.format.splat(),
    winston.format.json()
  ),
  defaultMeta: { service: 'auth-service' },
  transports: [
    // Rationale: Tách riêng file lỗi để quản trị viên dễ dàng theo dõi và xử lý.
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    // Ghi các cảnh báo bảo mật (ví dụ: login fail) vào file auth.log
    new winston.transports.File({ filename: 'logs/auth.log', level: 'warn' }),
    // File tổng hợp chứa tất cả các loại log
    new winston.transports.File({ filename: 'logs/combined.log' }),
    // Hiển thị ra console khi đang phát triển (Development)
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

module.exports = logger;
