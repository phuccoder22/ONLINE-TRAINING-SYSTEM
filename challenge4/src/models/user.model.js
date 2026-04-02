const { DataTypes } = require('sequelize'); // Import DataTypes để khai báo kiểu dữ liệu cho các cột trong Database
const sequelize = require('../config/database'); // Import kết nối database đã được cấu hình từ trước

// Định nghĩa Model 'User' tương ứng với bảng 'users' trong database. Khai báo các field thông tin công khai (không nhạy cảm)
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID, // Sử dụng mã UUID (vd: 123e4567-e89b-12d3...) thay vì số nguyên tăng dần Auto Increment nhằm tăng tính bảo mật bảo vệ tài nguyên
    defaultValue: DataTypes.UUIDV4, // Tự sinh ra UUID phiên bản 4 cho mỗi record mới insert
    primaryKey: true, // Đánh dấu đây là khóa chính của bảng
  },
  full_name: {
    type: DataTypes.STRING(100), // Kiểu chuỗi, giới hạn độ dài tối đa 100 ký tự
    allowNull: false, // Ràng buộc phía DB không cho phép (NULL) rỗng
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false, // Email bắt buộc nhập
    unique: true, // Ràng buộc UNIQUE mức DB: Không cho phép 2 bản ghi có chung một địa chỉ email
    validate: {
      isEmail: true, // Sequelize sẽ tiến hành kiểm tra có đúng format email hay không trước khi chạy lệnh SQL INSERT/UPDATE
    },
  },
  role_id: {
    type: DataTypes.INTEGER, // Quản lý quyền hệ thống (Role Based Access Control) - 1: Admin, 2: Giáo viên, 3: Học viên
    defaultValue: 3, // Mặc định mỗi account mới đăng ký sẽ là Học viên (Student)
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'ACTIVE'), // Kiểu ENUM (Danh sách cố định tĩnh). Cột này chỉ chứa 1 trong 2 chữ PENDING hoặc ACTIVE.
    defaultValue: 'PENDING', // Trạng thái khởi điểm là 'PENDING'. Người dùng chưa xác thực OTP sẽ nằm ở Trạng thái này và bị cấm Đăng nhập
  },
}, {
  tableName: 'users', // Define rõ tên bảng dưới Database Server là gì thay vì để model tự sinh
  timestamps: true, // Kích hoạt cơ chế tự tạo field createdAt và updatedAt để biết thời gian sửa/xóa dữ liệu
  underscored: true, // Cấu hình field name: chuyển các tên chuẩn js (như createdAt) thành chuẩn DB (created_at).
});

module.exports = User; // Lệnh export file để các module khác (VD: Auth Controller) import vào sử dụng
