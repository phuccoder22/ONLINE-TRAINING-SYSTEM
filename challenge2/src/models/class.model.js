const { v4: uuidv4 } = require('uuid');

/**
 * Tạo một Class entity mới
 */
const createClass = (name, courseId, startDate, endDate) => ({
  id: uuidv4(),
  name,
  courseId,
  startDate,
  endDate,
  createdAt: new Date().toISOString(),
});

module.exports = { createClass };
