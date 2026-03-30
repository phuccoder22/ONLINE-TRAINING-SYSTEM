const { classes, courses } = require('../data/store');
const { createClass } = require('../models/class.model');
const { validateCreateClass, validateUpdateClass } = require('../validators/class.validator');
const { sendSuccess, sendError } = require('../utils/response');
const { logger } = require('../middlewares/logger.middleware');

// GET /api/classes
const getAllClasses = (req, res) => {
  try {
    logger.info(`GET /api/classes - returned ${classes.length} classes`);
    return sendSuccess(res, classes, 'Classes retrieved successfully');
  } catch (error) {
    logger.error(`GET /api/classes - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// GET /api/classes/:id
const getClassById = (req, res) => {
  try {
    const cls = classes.find((c) => c.id === req.params.id);
    if (!cls) {
      logger.error(`GET /api/classes/${req.params.id} - Not found`);
      return sendError(res, `Class with id '${req.params.id}' not found`, 404);
    }
    logger.info(`GET /api/classes/${req.params.id} - Found`);
    return sendSuccess(res, cls, 'Class retrieved successfully');
  } catch (error) {
    logger.error(`GET /api/classes/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// POST /api/classes
const createClassHandler = (req, res) => {
  try {
    const violations = validateCreateClass(req.body);

    // Kiểm tra courseId có tồn tại không
    if (req.body.courseId && !violations.find((v) => v.field === 'courseId')) {
      const courseExists = courses.find((c) => c.id === req.body.courseId);
      if (!courseExists) {
        violations.push({ field: 'courseId', message: `Course with id '${req.body.courseId}' does not exist` });
      }
    }

    if (violations.length > 0) {
      logger.error(`POST /api/classes - Validation failed: ${JSON.stringify(violations)}`);
      return sendError(res, 'Validation failed', 400, violations);
    }

    const { name, courseId, startDate, endDate } = req.body;
    const cls = createClass(name.trim(), courseId, startDate, endDate);
    classes.push(cls);

    logger.info(`POST /api/classes - Created class id=${cls.id}`);
    return sendSuccess(res, cls, 'Class created successfully', 201);
  } catch (error) {
    logger.error(`POST /api/classes - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// PUT /api/classes/:id
const updateClassHandler = (req, res) => {
  try {
    const cls = classes.find((c) => c.id === req.params.id);
    if (!cls) {
      logger.error(`PUT /api/classes/${req.params.id} - Not found`);
      return sendError(res, `Class with id '${req.params.id}' not found`, 404);
    }

    const violations = validateUpdateClass(req.body);

    // Kiểm tra courseId mới có tồn tại không
    if (req.body.courseId && !violations.find((v) => v.field === 'courseId')) {
      const courseExists = courses.find((c) => c.id === req.body.courseId);
      if (!courseExists) {
        violations.push({ field: 'courseId', message: `Course with id '${req.body.courseId}' does not exist` });
      }
    }

    if (violations.length > 0) {
      logger.error(`PUT /api/classes/${req.params.id} - Validation failed: ${JSON.stringify(violations)}`);
      return sendError(res, 'Validation failed', 400, violations);
    }

    const { name, courseId, startDate, endDate } = req.body;
    if (name !== undefined) cls.name = name.trim();
    if (courseId !== undefined) cls.courseId = courseId;
    if (startDate !== undefined) cls.startDate = startDate;
    if (endDate !== undefined) cls.endDate = endDate;
    cls.updatedAt = new Date().toISOString();

    logger.info(`PUT /api/classes/${req.params.id} - Updated`);
    return sendSuccess(res, cls, 'Class updated successfully');
  } catch (error) {
    logger.error(`PUT /api/classes/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// DELETE /api/classes/:id
const deleteClassHandler = (req, res) => {
  try {
    const index = classes.findIndex((c) => c.id === req.params.id);
    if (index === -1) {
      logger.error(`DELETE /api/classes/${req.params.id} - Not found`);
      return sendError(res, `Class with id '${req.params.id}' not found`, 404);
    }

    const deleted = classes.splice(index, 1)[0];
    logger.info(`DELETE /api/classes/${req.params.id} - Deleted`);
    return sendSuccess(res, deleted, 'Class deleted successfully');
  } catch (error) {
    logger.error(`DELETE /api/classes/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

module.exports = {
  getAllClasses,
  getClassById,
  createClassHandler,
  updateClassHandler,
  deleteClassHandler,
};
