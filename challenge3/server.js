const express = require('express');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const sequelize = require('./src/config/database');
const authRoutes = require('./src/routes/auth.routes');
const swaggerSpec = require('./src/config/swagger');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

/**
 * Standard Middlewares
 */
app.use(express.json());
app.use(morgan('dev'));

/**
 * Swagger Documentation Route (Day 9 Standard)
 */
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * Auth API Routes - /auth/register, /auth/login, /auth/me
 */
app.use('/auth', authRoutes);

/**
 * Health Check & Base route
 */
app.get('/', (req, res) => {
  res.send('LMS Authentication API is running... Check /api-docs for Swagger UI.');
});

/**
 * Database Synchronization & Server Startup
 */
sequelize
  .sync({
    alter: true,
  })
  .then(() => {
    console.log('✅ Connection to PostgreSQL has been established successfully.');
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
      console.log(`📖 API Documentation: http://localhost:${PORT}/api-docs`);
    });
  })
  .catch((err) => {
    console.error('❌ Unable to connect to the database:', err);
    process.exit(1);
  });
