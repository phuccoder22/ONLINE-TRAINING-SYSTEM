const { DataTypes } = require('sequelize');
const sequelize = require('../config/database'); 

// Định nghĩa Model 'UserAuth' tương ứng với bảng 'user_auth'. Bảng này tách biệt chuyên lưu Trữ thông tin tuyệt mật bảo mật
const UserAuth = sequelize.define('UserAuth', {
  user_id: { // Đây vừa là Khóa chính, lại VỪA là Khóa ngoại tham chiếu đến bảng users
    type: DataTypes.UUID,
    primaryKey: true, // Đảm bảo tỉ lệ dữ liệu 1-1 (Mỗi User chỉ có 1 row UserAuth tương ứng)
    allowNull: false, 
    references: {
      model: 'users', // Cho DB biết cột này móc vào bảng tên là 'users'
      key: 'id', // Móc vào cột 'id' của bảng 'users' ở trên
    },
    onDelete: 'CASCADE', // Hành vi "Xếp tầng": Nếu Admin XÓA record trong bảng users, thì UserAuth này cũng TỰ ĐỘNG BỊ XÓA THEO DB mà không cần code
  },
  password_hash: {
    type: DataTypes.TEXT, // Lưu trữ mật khẩu đã bị mã hóa nát phò dăm bởi thuật toán Bcrypt. Dùng TEXT thay vì STRING vì chuỗi Bcrypt thường khá dài.
    allowNull: false, // Luôn luôn bắt buộc
  },
  otp_code: {
    type: DataTypes.STRING(6), // Cột lưu trữ Mã OTP cố định 6 chữ số (ví dụ: '883901'). String chứa số để nếu có số 0 ở đầu (012345) nó ko bị mất
    allowNull: true, // CHỈ có dữ liệu khi User đăng ký, hoặc yêu cầu Quên mật khẩu, ngoài ra để trống (null)
  },
  otp_expiry: {
    type: DataTypes.DATE, // Lưu mốc thời gian hết hạn chính xác của OTP (ví dụ 14:05:00 ngày hôm nay). 
    allowNull: true, 
  },
}, {
  tableName: 'user_auth',
  timestamps: true, // Tạo fields created_at, updated_at
  underscored: true, 
});

module.exports = UserAuth;
