const { v4: uuidv4 } = require('uuid');

/**
 * Tạo một Course entity mới
 * @param {string} name
 * @param {string} description
 */
const createCourse = (name, description = '') => ({
  id: uuidv4(),
  name,
  description,
  createdAt: new Date().toISOString(),
});

module.exports = { createCourse };
