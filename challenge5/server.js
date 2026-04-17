const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const dotenv = require('dotenv');
const apiRoutes = require('./src/routes/api');
const logger = require('./src/utils/logger');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Challenge 5 - Auth API Testing',
      version: '1.0.0',
      description: 'API documentation for JWT authentication and role-based access control'
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    }
  },
  apis: ['./src/routes/*.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Base route
app.get('/', (req, res) => {
  res.redirect('/api-docs');
});

const errorHandler = require('./src/middleware/errorMiddleware');

// Mounting API routes
app.use('/api', apiRoutes);

// 404 Not Found Handler
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
    errorCode: "NOT_FOUND"
  });
});

// Centralized Error Handling Middleware (Must be last)
app.use(errorHandler);

const sequelize = require('./src/config/database');

// Sync Database & Start Server
const startServer = async () => {
  try {
    // In production, use migrations. For testing, sync() is fine.
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    
    // sync({ alter: true }) ensures tables exist and match models
    await sequelize.sync();
    logger.info('Database models synced.');

    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
      console.log(`\x1b[32m%s\x1b[0m`, `Swagger UI: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    logger.error('Unable to start server:', { error: error.message });
    process.exit(1);
  }
};

startServer();
