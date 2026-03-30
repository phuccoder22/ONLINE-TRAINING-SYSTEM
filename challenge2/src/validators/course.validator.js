/**
 * Validator cho Course entity
 * Trả về mảng violations nếu có lỗi, mảng rỗng nếu hợp lệ
 */

const validateCreateCourse = (body) => {
  const violations = [];

  if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
    violations.push({ field: 'name', message: 'Name is required and must be a non-empty string' });
  } else if (body.name.trim().length > 255) {
    violations.push({ field: 'name', message: 'Name must not exceed 255 characters' });
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    violations.push({ field: 'description', message: 'Description must be a string' });
  }

  return violations;
};

const validateUpdateCourse = (body) => {
  const violations = [];

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      violations.push({ field: 'name', message: 'Name must be a non-empty string' });
    } else if (body.name.trim().length > 255) {
      violations.push({ field: 'name', message: 'Name must not exceed 255 characters' });
    }
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    violations.push({ field: 'description', message: 'Description must be a string' });
  }

  return violations;
};

module.exports = { validateCreateCourse, validateUpdateCourse };
