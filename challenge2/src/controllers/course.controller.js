const { courses } = require('../data/store');
const { createCourse } = require('../models/course.model');
const { validateCreateCourse, validateUpdateCourse } = require('../validators/course.validator');
const { sendSuccess, sendError } = require('../utils/response');
const { logger } = require('../middlewares/logger.middleware');

// GET /api/courses
const getAllCourses = (req, res) => {
  try {
    logger.info(`GET /api/courses - returned ${courses.length} courses`);
    return sendSuccess(res, courses, 'Courses retrieved successfully');
  } catch (error) {
    logger.error(`GET /api/courses - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// GET /api/courses/:id
const getCourseById = (req, res) => {
  try {
    const course = courses.find((c) => c.id === req.params.id);
    if (!course) {
      logger.error(`GET /api/courses/${req.params.id} - Not found`);
      return sendError(res, `Course with id '${req.params.id}' not found`, 404);
    }
    logger.info(`GET /api/courses/${req.params.id} - Found`);
    return sendSuccess(res, course, 'Course retrieved successfully');
  } catch (error) {
    logger.error(`GET /api/courses/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// POST /api/courses
const createCourseHandler = (req, res) => {
  try {
    const violations = validateCreateCourse(req.body);
    if (violations.length > 0) {
      logger.error(`POST /api/courses - Validation failed: ${JSON.stringify(violations)}`);
      return sendError(res, 'Validation failed', 400, violations);
    }

    const { name, description } = req.body;
    const course = createCourse(name.trim(), description ? description.trim() : '');
    courses.push(course);

    logger.info(`POST /api/courses - Created course id=${course.id}`);
    return sendSuccess(res, course, 'Course created successfully', 201);
  } catch (error) {
    logger.error(`POST /api/courses - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// PUT /api/courses/:id
const updateCourseHandler = (req, res) => {
  try {
    const course = courses.find((c) => c.id === req.params.id);
    if (!course) {
      logger.error(`PUT /api/courses/${req.params.id} - Not found`);
      return sendError(res, `Course with id '${req.params.id}' not found`, 404);
    }

    const violations = validateUpdateCourse(req.body);
    if (violations.length > 0) {
      logger.error(`PUT /api/courses/${req.params.id} - Validation failed: ${JSON.stringify(violations)}`);
      return sendError(res, 'Validation failed', 400, violations);
    }

    const { name, description } = req.body;
    if (name !== undefined) course.name = name.trim();
    if (description !== undefined) course.description = description.trim();
    course.updatedAt = new Date().toISOString();

    logger.info(`PUT /api/courses/${req.params.id} - Updated`);
    return sendSuccess(res, course, 'Course updated successfully');
  } catch (error) {
    logger.error(`PUT /api/courses/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

// DELETE /api/courses/:id
const deleteCourseHandler = (req, res) => {
  try {
    const index = courses.findIndex((c) => c.id === req.params.id);
    if (index === -1) {
      logger.error(`DELETE /api/courses/${req.params.id} - Not found`);
      return sendError(res, `Course with id '${req.params.id}' not found`, 404);
    }

    const deleted = courses.splice(index, 1)[0];
    logger.info(`DELETE /api/courses/${req.params.id} - Deleted`);
    return sendSuccess(res, deleted, 'Course deleted successfully');
  } catch (error) {
    logger.error(`DELETE /api/courses/${req.params.id} - ${error.message}`);
    return sendError(res, 'Internal server error', 500);
  }
};

module.exports = {
  getAllCourses,
  getCourseById,
  createCourseHandler,
  updateCourseHandler,
  deleteCourseHandler,
};
