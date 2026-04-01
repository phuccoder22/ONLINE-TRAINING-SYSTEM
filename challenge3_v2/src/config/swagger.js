const swaggerJsDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LMS - Auth Version 2 (Junior Level)',
      version: '1.0.0',
      description: 'Bản nâng cấp 2 bảng (Users + UserAuth), JWT 1h, Ghi log lỗi Winston.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Vipro Dev Server',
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
  apis: ['./src/routes/*.js'], // Quét toàn bộ file trong thư mục routes
};

module.exports = swaggerJsDoc(options);
