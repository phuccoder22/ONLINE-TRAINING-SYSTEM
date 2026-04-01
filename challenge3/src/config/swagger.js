const swaggerJsDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LMS - Authentication API Documentation',
      version: '1.0.0',
      description: 'Tài liệu API cho Challenge 3: Đăng ký, Đăng nhập & Profile (Day 14 Standard)',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Vietpro Dev Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  apis: ['./src/routes/*.js', './server.js'],
};

module.exports = swaggerJsDoc(options);
