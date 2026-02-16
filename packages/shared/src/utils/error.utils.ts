export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const ErrorMessages = {
  UNAUTHORIZED: 'Unauthorized access',
  FORBIDDEN: 'Access forbidden',
  NOT_FOUND: 'Resource not found',
  VALIDATION_ERROR: 'Validation error',
  INTERNAL_ERROR: 'Internal server error',
  INVALID_CREDENTIALS: 'Invalid username or password',
  USER_EXISTS: 'Username already exists',
  EMPLOYEE_NOT_FOUND: 'Employee not found',
  DEPARTMENT_NOT_FOUND: 'Department not found',
  EMPLOYEE_CODE_EXISTS: 'Employee code already exists',
  EMAIL_EXISTS: 'Email already exists'
};
