const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/configs/swagger');
const { httpLogger, logger } = require('./src/middlewares/logger.middleware');
const courseRoutes = require('./src/routes/course.routes');
const classRoutes = require('./src/routes/class.routes');
const { sendError } = require('./src/utils/response');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middlewares ───────────────────────────────────────
app.use(express.json());
app.use(httpLogger);

// ─── Routes ───────────────────────────────────────────
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/api/courses', courseRoutes);
app.use('/api/classes', classRoutes);

// ─── Health check ─────────────────────────────────────
app.get('/', (req, res) => {
  res.json({ status: 'success', message: 'API is running 🚀' });
});

// ─── 404 handler ──────────────────────────────────────
app.use((req, res) => {
  logger.error(`404 - Route not found: ${req.method} ${req.originalUrl}`);
  return sendError(res, `Route '${req.originalUrl}' not found`, 404);
});

// ─── Global error handler ─────────────────────────────
app.use((err, req, res, next) => {
  logger.error(`Unhandled error: ${err.message}`);
  return sendError(res, 'Internal server error', 500);
});

// ─── Start server ─────────────────────────────────────
app.listen(PORT, () => {
  logger.info(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
