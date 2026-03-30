const swaggerJsdoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Courses & Classes CRUD API',
      version: '1.0.0',
      description: 'RESTful API để quản lý Courses và Classes. Bao gồm validation, logging và chuẩn JSON response.',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],
    components: {
      schemas: {
        Course: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            name: { type: 'string', example: 'Node.js Basics' },
            description: { type: 'string', example: 'Learn Node.js from scratch' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateCourseRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', example: 'Node.js Basics' },
            description: { type: 'string', example: 'Learn Node.js from scratch' },
          },
        },
        UpdateCourseRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Node.js Advanced' },
            description: { type: 'string', example: 'Advanced Node.js topics' },
          },
        },
        Class: {
          type: 'object',
          properties: {
            id: { type: 'string', example: 'b2c3d4e5-f6a7-8901-bcde-f12345678901' },
            name: { type: 'string', example: 'Class A - Morning' },
            courseId: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            startDate: { type: 'string', format: 'date', example: '2024-01-15' },
            endDate: { type: 'string', format: 'date', example: '2024-06-15' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateClassRequest: {
          type: 'object',
          required: ['name', 'courseId', 'startDate', 'endDate'],
          properties: {
            name: { type: 'string', example: 'Class A - Morning' },
            courseId: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            startDate: { type: 'string', format: 'date', example: '2024-01-15' },
            endDate: { type: 'string', format: 'date', example: '2024-06-15' },
          },
        },
        UpdateClassRequest: {
          type: 'object',
          properties: {
            name: { type: 'string', example: 'Class B - Evening' },
            courseId: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
            startDate: { type: 'string', format: 'date', example: '2024-02-01' },
            endDate: { type: 'string', format: 'date', example: '2024-07-01' },
          },
        },
        SuccessResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'success' },
            message: { type: 'string', example: 'Operation completed successfully' },
            data: { type: 'object' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            status: { type: 'string', example: 'error' },
            message: { type: 'string', example: 'Validation failed' },
            violations: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  field: { type: 'string', example: 'name' },
                  message: { type: 'string', example: 'Name is required' },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
