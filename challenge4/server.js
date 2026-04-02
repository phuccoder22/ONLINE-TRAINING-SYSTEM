const express = require('express');
const swaggerUi = require('swagger-ui-express');
const sequelize = require('./src/config/database');
const authRoutes = require('./src/routes/auth.routes');
const swaggerSpec = require('./src/config/swagger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

/**
 * Basic Middlewares
 */
app.use(express.json());

/**
 * API Documentation (Swagger UI) - Check http://localhost:3000/api-docs
 */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * Authentication Routes (Day 14 Standard)
 */
app.use('/auth', authRoutes);

/**
 * Health Check
 */
app.get('/', (req, res) => {
  res.send('LMS Auth V2 (Junior Level) is running... Go to /api-docs to test.');
});

/**
 * Startup Logic
 */
sequelize
  .sync({
    alter: true,
  }) // Tự động tạo/cập nhật bảng Users và UserAuth
  .then(() => {
    console.log('✅ Connection to PostgreSQL Success (V2 - Split Tables).');
    app.listen(PORT, () => {
      console.log(`🚀 Server Version 2 is running on http://localhost:${PORT}`);
      console.log(`📖 Swagger Documentation: http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('❌ Database Sync Error:', err);
    process.exit(1);
  });
