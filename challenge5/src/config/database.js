const { Sequelize } = require('sequelize');
require('dotenv').config();

/**
 * Database Configuration - Cấu hình kết nối cơ sở dữ liệu.
 * 
 * PHẦN 4: CẤU HÌNH DATABASE
 * 
 * Ý nghĩa: Đây là cầu nối duy nhất giữa ứng dụng Node.js và hệ quản trị CSDL PostgreSQL.
 * 
 * Phạm vi: Được import và sử dụng bởi tất cả các Model trong hệ thống.
 * 
 * Tại sao sử dụng Sequelize (ORM):
 * 1. Abstraction: Không cần viết SQL thuần cho các thao tác cơ bản, giúp code sạch hơn.
 * 2. Security: Tự động ngăn chặn các cuộc tấn công SQL Injection.
 * 3. Portability: Dễ dàng chuyển đổi sang DB khác (MySQL, SQLite) nếu cần trong tương lai.
 */
const sequelize = new Sequelize(
  // Rationale: Sử dụng biến môi trường giúp bảo mật thông tin nhạy cảm.
  // Không bao giờ được hardcode mật khẩu trực tiếp vào mã nguồn.
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false, // Tắt log SQL thuần để console gọn gàng hơn trong quá trình test
  }
);

module.exports = sequelize;
