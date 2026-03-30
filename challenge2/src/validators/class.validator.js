/**
 * Validator cho Class entity
 * Trả về mảng violations nếu có lỗi, mảng rỗng nếu hợp lệ
 */

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidDate = (str) => DATE_REGEX.test(str) && !isNaN(Date.parse(str));

const validateCreateClass = (body) => {
  const violations = [];

  if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
    violations.push({ field: 'name', message: 'Name is required and must be a non-empty string' });
  } else if (body.name.trim().length > 255) {
    violations.push({ field: 'name', message: 'Name must not exceed 255 characters' });
  }

  if (!body.courseId || typeof body.courseId !== 'string' || body.courseId.trim() === '') {
    violations.push({ field: 'courseId', message: 'courseId is required' });
  }

  if (!body.startDate) {
    violations.push({ field: 'startDate', message: 'startDate is required' });
  } else if (!isValidDate(body.startDate)) {
    violations.push({ field: 'startDate', message: 'startDate must be a valid date in format YYYY-MM-DD' });
  }

  if (!body.endDate) {
    violations.push({ field: 'endDate', message: 'endDate is required' });
  } else if (!isValidDate(body.endDate)) {
    violations.push({ field: 'endDate', message: 'endDate must be a valid date in format YYYY-MM-DD' });
  }

  if (body.startDate && body.endDate && isValidDate(body.startDate) && isValidDate(body.endDate)) {
    if (new Date(body.startDate) >= new Date(body.endDate)) {
      violations.push({ field: 'endDate', message: 'endDate must be after startDate' });
    }
  }

  return violations;
};

const validateUpdateClass = (body) => {
  const violations = [];

  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim() === '') {
      violations.push({ field: 'name', message: 'Name must be a non-empty string' });
    } else if (body.name.trim().length > 255) {
      violations.push({ field: 'name', message: 'Name must not exceed 255 characters' });
    }
  }

  if (body.courseId !== undefined && (typeof body.courseId !== 'string' || body.courseId.trim() === '')) {
    violations.push({ field: 'courseId', message: 'courseId must be a non-empty string' });
  }

  if (body.startDate !== undefined && !isValidDate(body.startDate)) {
    violations.push({ field: 'startDate', message: 'startDate must be a valid date in format YYYY-MM-DD' });
  }

  if (body.endDate !== undefined && !isValidDate(body.endDate)) {
    violations.push({ field: 'endDate', message: 'endDate must be a valid date in format YYYY-MM-DD' });
  }

  const start = body.startDate;
  const end = body.endDate;
  if (start && end && isValidDate(start) && isValidDate(end)) {
    if (new Date(start) >= new Date(end)) {
      violations.push({ field: 'endDate', message: 'endDate must be after startDate' });
    }
  }

  return violations;
};

module.exports = { validateCreateClass, validateUpdateClass };
