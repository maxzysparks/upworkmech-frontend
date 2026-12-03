import { REGEX_PATTERNS, VALIDATION_RULES, FILE_CONFIG } from './constants';

// ================== VALIDATION RESULT TYPES ==================

/**
 * Validation result interface
 */
export interface ValidationResult {
  isValid: boolean;
  error?: string;
  errors?: string[];
}

/**
 * Field validation result with field name
 */
export interface FieldValidationResult extends ValidationResult {
  field: string;
}

/**
 * Form validation result with multiple fields
 */
export interface FormValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
  fieldErrors: FieldValidationResult[];
}

// ================== BASIC VALIDATORS ==================

/**
 * Check if value is required and not empty
 */
export const validateRequired = (value: any, fieldName?: string): ValidationResult => {
  const isEmpty = value === null || 
                  value === undefined || 
                  (typeof value === 'string' && value.trim() === '') ||
                  (Array.isArray(value) && value.length === 0);

  return {
    isValid: !isEmpty,
    error: isEmpty ? `${fieldName || 'Field'} is required` : undefined,
  };
};

/**
 * Validate minimum length
 */
export const validateMinLength = (
  value: string, 
  minLength: number, 
  fieldName?: string
): ValidationResult => {
  const isValidMin = value && value.length >= minLength;
  
  return {
    isValid: Boolean(isValidMin),
    error: !isValidMin ? `${fieldName || 'Field'} must be at least ${minLength} characters` : undefined,
  };
};

/**
 * Validate maximum length
 */
export const validateMaxLength = (
  value: string, 
  maxLength: number, 
  fieldName?: string
): ValidationResult => {
  const isValidLength = !value || value.length <= maxLength;
  
  return {
    isValid: isValidLength,
    error: !isValidLength ? `${fieldName || 'Field'} must not exceed ${maxLength} characters` : undefined,
  };
};

/**
 * Validate length range
 */
export const validateLength = (
  value: string, 
  minLength: number, 
  maxLength: number, 
  fieldName?: string
): ValidationResult => {
  if (!value) {
    return { isValid: true };
  }

  const length = value.length;
  const isValidLength = length >= minLength && length <= maxLength;
  
  return {
    isValid: isValidLength,
    error: !isValidLength ? 
      `${fieldName || 'Field'} must be between ${minLength} and ${maxLength} characters` : 
      undefined,
  };
};

/**
 * Validate using regex pattern
 */
export const validatePattern = (
  value: string, 
  pattern: RegExp, 
  errorMessage: string
): ValidationResult => {
  if (!value) {
    return { isValid: true };
  }

  const isValid = pattern.test(value);
  
  return {
    isValid,
    error: !isValid ? errorMessage : undefined,
  };
};

// ================== EMAIL VALIDATORS ==================

/**
 * Validate email address
 */
export const validateEmail = (email: string): ValidationResult => {
  if (!email) {
    return { isValid: false, error: 'Email is required' };
  }

  const trimmedEmail = email.trim().toLowerCase();
  const isValid = REGEX_PATTERNS.EMAIL.test(trimmedEmail);
  
  return {
    isValid,
    error: !isValid ? VALIDATION_RULES.EMAIL.MESSAGE : undefined,
  };
};

/**
 * Validate email with additional checks
 */
export const validateEmailStrict = (email: string): ValidationResult => {
  const basicValidation = validateEmail(email);
  if (!basicValidation.isValid) {
    return basicValidation;
  }

  const trimmedEmail = email.trim().toLowerCase();
  
  // Additional checks
  const errors: string[] = [];
  
  // Check for consecutive dots
  if (trimmedEmail.includes('..')) {
    errors.push('Email cannot contain consecutive dots');
  }
  
  // Check for dots at start or end of local part
  const [localPart] = trimmedEmail.split('@');
  if (localPart.startsWith('.') || localPart.endsWith('.')) {
    errors.push('Email cannot start or end with a dot before @');
  }
  
  // Check length limits
  if (localPart.length > 64) {
    errors.push('Email local part cannot exceed 64 characters');
  }
  
  if (trimmedEmail.length > 254) {
    errors.push('Email cannot exceed 254 characters');
  }

  return {
    isValid: errors.length === 0,
    error: errors.length > 0 ? errors[0] : undefined,
    errors,
  };
};

// ================== PASSWORD VALIDATORS ==================

/**
 * Validate password strength
 */
export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, error: 'Password is required' };
  }

  const errors: string[] = [];
  
  // Check minimum length
  if (password.length < VALIDATION_RULES.PASSWORD.MIN_LENGTH) {
    errors.push(`Password must be at least ${VALIDATION_RULES.PASSWORD.MIN_LENGTH} characters long`);
  }
  
  // Check for lowercase letter
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  // Check for uppercase letter
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  // Check for number
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  // Check for special character
  if (!/[@$!%*?&]/.test(password)) {
    errors.push('Password must contain at least one special character (@$!%*?&)');
  }

  return {
    isValid: errors.length === 0,
    error: errors.length > 0 ? errors[0] : undefined,
    errors,
  };
};

/**
 * Validate password confirmation
 */
export const validatePasswordConfirmation = (
  password: string, 
  confirmPassword: string
): ValidationResult => {
  if (!confirmPassword) {
    return { isValid: false, error: 'Password confirmation is required' };
  }

  const isValid = password === confirmPassword;
  
  return {
    isValid,
    error: !isValid ? 'Passwords do not match' : undefined,
  };
};

/**
 * Calculate password strength score (0-100)
 */
export const calculatePasswordStrength = (password: string): {
  score: number;
  level: 'very-weak' | 'weak' | 'fair' | 'good' | 'strong';
  feedback: string[];
} => {
  if (!password) {
    return { score: 0, level: 'very-weak', feedback: ['Enter a password'] };
  }

  let score = 0;
  const feedback: string[] = [];

  // Length scoring
  if (password.length >= 8) score += 25;
  else feedback.push('Use at least 8 characters');
  
  if (password.length >= 12) score += 15;
  else if (password.length >= 8) feedback.push('Consider using 12+ characters for better security');

  // Character variety scoring
  if (/[a-z]/.test(password)) score += 15;
  else feedback.push('Add lowercase letters');
  
  if (/[A-Z]/.test(password)) score += 15;
  else feedback.push('Add uppercase letters');
  
  if (/\d/.test(password)) score += 15;
  else feedback.push('Add numbers');
  
  if (/[@$!%*?&]/.test(password)) score += 15;
  else feedback.push('Add special characters (@$!%*?&)');

  // Pattern scoring
  if (/[a-z].*[A-Z]|[A-Z].*[a-z]/.test(password)) score += 5; // Mixed case
  if (/\d.*[a-zA-Z]|[a-zA-Z].*\d/.test(password)) score += 5; // Mixed alphanumeric

  // Deductions for common patterns
  if (/(.)\1{2,}/.test(password)) score -= 10; // Repeated characters
  if (/123|abc|qwe/i.test(password)) score -= 10; // Sequential patterns
  if (/password|123456|qwerty/i.test(password)) score -= 20; // Common passwords

  score = Math.max(0, Math.min(100, score));

  let level: 'very-weak' | 'weak' | 'fair' | 'good' | 'strong';
  if (score < 20) level = 'very-weak';
  else if (score < 40) level = 'weak';
  else if (score < 60) level = 'fair';
  else if (score < 80) level = 'good';
  else level = 'strong';

  return { score, level, feedback };
};

// ================== PHONE NUMBER VALIDATORS ==================

/**
 * Validate Nigerian phone number
 */
export const validatePhoneNumber = (phone: string): ValidationResult => {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' };
  }

  const cleaned = phone.replace(/\D/g, '');
  const isValid = REGEX_PATTERNS.PHONE_NG.test(phone) || 
                  /^234[789][01]\d{8}$/.test(cleaned) || 
                  /^0[789][01]\d{8}$/.test(cleaned) ||
                  /^[789][01]\d{8}$/.test(cleaned);
  
  return {
    isValid,
    error: !isValid ? VALIDATION_RULES.PHONE.MESSAGE : undefined,
  };
};

/**
 * Validate international phone number format
 */
export const validateInternationalPhone = (phone: string): ValidationResult => {
  if (!phone) {
    return { isValid: false, error: 'Phone number is required' };
  }

  // Basic international format validation
  const isValid = /^[+]?[1-9]\d{1,14}$/.test(phone.replace(/[\s()-]/g, ''));
  
  return {
    isValid,
    error: !isValid ? 'Please enter a valid international phone number' : undefined,
  };
};

// ================== NAME VALIDATORS ==================

/**
 * Validate person name
 */
export const validateName = (name: string, fieldName = 'Name'): ValidationResult => {
  if (!name) {
    return { isValid: false, error: `${fieldName} is required` };
  }

  const trimmedName = name.trim();
  
  if (trimmedName.length < VALIDATION_RULES.NAME.MIN_LENGTH) {
    return { 
      isValid: false, 
      error: `${fieldName} must be at least ${VALIDATION_RULES.NAME.MIN_LENGTH} characters` 
    };
  }

  if (trimmedName.length > VALIDATION_RULES.NAME.MAX_LENGTH) {
    return { 
      isValid: false, 
      error: `${fieldName} must not exceed ${VALIDATION_RULES.NAME.MAX_LENGTH} characters` 
    };
  }

  const isValid = VALIDATION_RULES.NAME.PATTERN.test(trimmedName);
  
  return {
    isValid,
    error: !isValid ? VALIDATION_RULES.NAME.MESSAGE : undefined,
  };
};

/**
 * Validate full name (first + last)
 */
export const validateFullName = (name: string): ValidationResult => {
  const nameValidation = validateName(name, 'Full name');
  if (!nameValidation.isValid) {
    return nameValidation;
  }

  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) {
    return { 
      isValid: false, 
      error: 'Please enter both first and last name' 
    };
  }

  return { isValid: true };
};

// ================== VEHICLE VALIDATORS ==================

/**
 * Validate VIN (Vehicle Identification Number)
 */
export const validateVIN = (vin: string): ValidationResult => {
  if (!vin) {
    return { isValid: true }; // VIN is optional
  }

  const cleanVin = vin.toUpperCase().replace(/[^A-HJ-NPR-Z0-9]/g, '');
  const isValid = VALIDATION_RULES.VIN.PATTERN.test(cleanVin);
  
  return {
    isValid,
    error: !isValid ? VALIDATION_RULES.VIN.MESSAGE : undefined,
  };
};

/**
 * Validate license plate (Nigerian format)
 */
export const validateLicensePlate = (plate: string): ValidationResult => {
  if (!plate) {
    return { isValid: true }; // License plate is optional
  }

  const cleanPlate = plate.toUpperCase().replace(/[^A-Z0-9]/g, '');
  
  // Nigerian license plate formats
  const formats = [
    /^[A-Z]{3}[0-9]{3}[A-Z]{2}$/, // ABC123DE (standard)
    /^[A-Z]{2}[0-9]{3}[A-Z]{3}$/, // AB123CDE (some states)
    /^[0-9]{2}[A-Z]{2}[0-9]{3}[A-Z]{2}$/, // 12AB345CD (commercial)
  ];

  const isValid = formats.some(format => format.test(cleanPlate));
  
  return {
    isValid,
    error: !isValid ? 'Please enter a valid Nigerian license plate' : undefined,
  };
};

/**
 * Validate vehicle year
 */
export const validateVehicleYear = (year: number | string): ValidationResult => {
  if (!year) {
    return { isValid: false, error: 'Vehicle year is required' };
  }

  const yearNum = typeof year === 'string' ? parseInt(year, 10) : year;
  const currentYear = new Date().getFullYear();
  
  if (isNaN(yearNum)) {
    return { isValid: false, error: 'Please enter a valid year' };
  }

  if (yearNum < 1900) {
    return { isValid: false, error: 'Vehicle year cannot be before 1900' };
  }

  if (yearNum > currentYear + 1) {
    return { isValid: false, error: `Vehicle year cannot be after ${currentYear + 1}` };
  }

  return { isValid: true };
};

/**
 * Validate engine size
 */
export const validateEngineSize = (engineSize: string): ValidationResult => {
  if (!engineSize) {
    return { isValid: true }; // Engine size is optional
  }

  // Allow formats like: 2.0, 2.0L, 1.6L, 3000cc, etc.
  const isValid = /^(\d+\.?\d*)(L|l|CC|cc)?$/.test(engineSize.trim());
  
  return {
    isValid,
    error: !isValid ? 'Please enter a valid engine size (e.g., 2.0L, 1600cc)' : undefined,
  };
};

// ================== FILE VALIDATORS ==================

/**
 * Validate file type
 */
export const validateFileType = (
  file: File, 
  allowedTypes: string[]
): ValidationResult => {
  if (!file) {
    return { isValid: false, error: 'File is required' };
  }

  const isValid = allowedTypes.includes(file.type);
  
  return {
    isValid,
    error: !isValid ? 
      `Invalid file type. Allowed types: ${allowedTypes.join(', ')}` : 
      undefined,
  };
};

/**
 * Validate file size
 */
export const validateFileSize = (
  file: File, 
  maxSize: number
): ValidationResult => {
  if (!file) {
    return { isValid: false, error: 'File is required' };
  }

  const isValid = file.size <= maxSize;
  const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
  
  return {
    isValid,
    error: !isValid ? `File size must not exceed ${maxSizeMB}MB` : undefined,
  };
};

/**
 * Validate image file
 */
export const validateImageFile = (file: File): ValidationResult => {
  const typeValidation = validateFileType(file, [...FILE_CONFIG.ALLOWED_IMAGE_TYPES]);
  if (!typeValidation.isValid) {
    return typeValidation;
  }

  const sizeValidation = validateFileSize(file, FILE_CONFIG.MAX_IMAGE_SIZE);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }

  return { isValid: true };
};

/**
 * Validate document file
 */
export const validateDocumentFile = (file: File): ValidationResult => {
  const typeValidation = validateFileType(file, [...FILE_CONFIG.ALLOWED_DOCUMENT_TYPES]);
  if (!typeValidation.isValid) {
    return typeValidation;
  }

  const sizeValidation = validateFileSize(file, FILE_CONFIG.MAX_DOCUMENT_SIZE);
  if (!sizeValidation.isValid) {
    return sizeValidation;
  }

  return { isValid: true };
};

// ================== BUSINESS LOGIC VALIDATORS ==================

/**
 * Validate budget range
 */
export const validateBudgetRange = (
  min: number, 
  max: number
): ValidationResult => {
  if (min < 0 || max < 0) {
    return { isValid: false, error: 'Budget cannot be negative' };
  }

  if (min > max) {
    return { isValid: false, error: 'Minimum budget cannot be greater than maximum' };
  }

  if (min < 1000) {
    return { isValid: false, error: 'Minimum budget must be at least ₦1,000' };
  }

  if (max > 10000000) {
    return { isValid: false, error: 'Maximum budget cannot exceed ₦10,000,000' };
  }

  return { isValid: true };
};

/**
 * Validate rating value
 */
export const validateRating = (rating: number): ValidationResult => {
  if (rating < 1 || rating > 5) {
    return { isValid: false, error: 'Rating must be between 1 and 5' };
  }

  return { isValid: true };
};

/**
 * Validate coordinates
 */
export const validateCoordinates = (
  latitude: number, 
  longitude: number
): ValidationResult => {
  if (latitude < -90 || latitude > 90) {
    return { isValid: false, error: 'Latitude must be between -90 and 90' };
  }

  if (longitude < -180 || longitude > 180) {
    return { isValid: false, error: 'Longitude must be between -180 and 180' };
  }

  return { isValid: true };
};

// ================== URL VALIDATORS ==================

/**
 * Validate URL
 */
export const validateURL = (url: string): ValidationResult => {
  if (!url) {
    return { isValid: true }; // URL is optional
  }

  const isValid = REGEX_PATTERNS.URL.test(url);
  
  return {
    isValid,
    error: !isValid ? 'Please enter a valid URL' : undefined,
  };
};

/**
 * Validate domain name
 */
export const validateDomain = (domain: string): ValidationResult => {
  if (!domain) {
    return { isValid: false, error: 'Domain is required' };
  }

  const isValid = /^[a-zA-Z0-9][a-zA-Z0-9-]{1,61}[a-zA-Z0-9]\.[a-zA-Z]{2,}$/.test(domain);
  
  return {
    isValid,
    error: !isValid ? 'Please enter a valid domain name' : undefined,
  };
};

// ================== FORM VALIDATORS ==================

/**
 * Validate multiple fields and return combined result
 */
export const validateForm = (
  validations: Array<() => FieldValidationResult>
): FormValidationResult => {
  const fieldErrors: FieldValidationResult[] = [];
  const errors: Record<string, string> = {};

  for (const validation of validations) {
    const result = validation();
    fieldErrors.push(result);
    
    if (!result.isValid && result.error) {
      errors[result.field] = result.error;
    }
  }

  return {
    isValid: fieldErrors.every(result => result.isValid),
    errors,
    fieldErrors,
  };
};

/**
 * Create field validator helper
 */
export const createFieldValidator = (
  field: string,
  validator: (value: any) => ValidationResult
) => {
  return (value: any): FieldValidationResult => {
    const result = validator(value);
    return {
      ...result,
      field,
    };
  };
};

// ================== ASYNC VALIDATORS ==================

/**
 * Validate email uniqueness (async)
 */
export const validateEmailUniqueness = async (
  email: string,
  checkFunction: (email: string) => Promise<boolean>
): Promise<ValidationResult> => {
  const basicValidation = validateEmail(email);
  if (!basicValidation.isValid) {
    return basicValidation;
  }

  try {
    const isUnique = await checkFunction(email);
    
    return {
      isValid: isUnique,
      error: !isUnique ? 'Email is already registered' : undefined,
    };
  } catch (error) {
    return {
      isValid: false,
      error: 'Unable to verify email uniqueness',
    };
  }
};

/**
 * Validate username uniqueness (async)
 */
export const validateUsernameUniqueness = async (
  username: string,
  checkFunction: (username: string) => Promise<boolean>
): Promise<ValidationResult> => {
  if (!username) {
    return { isValid: false, error: 'Username is required' };
  }

  if (username.length < 3) {
    return { isValid: false, error: 'Username must be at least 3 characters' };
  }

  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    return { isValid: false, error: 'Username can only contain letters, numbers, hyphens, and underscores' };
  }

  try {
    const isUnique = await checkFunction(username);
    
    return {
      isValid: isUnique,
      error: !isUnique ? 'Username is already taken' : undefined,
    };
  } catch (error) {
    return {
      isValid: false,
      error: 'Unable to verify username availability',
    };
  }
};

// ================== COMPOSITE VALIDATORS ==================

/**
 * Validate job creation form
 */
export const validateJobForm = (jobData: {
  title: string;
  description: string;
  budgetMin: number;
  budgetMax: number;
  vehicleMake: string;
  vehicleModel: string;
  vehicleYear: number;
  location: string;
}): FormValidationResult => {
  return validateForm([
    () => createFieldValidator('title', (value) => {
      const requiredResult = validateRequired(value, 'Job title');
      if (!requiredResult.isValid) return requiredResult;
      return validateLength(value, 5, 100, 'Job title');
    })(jobData.title),
    () => createFieldValidator('description', (value) => {
      const requiredResult = validateRequired(value, 'Job description');
      if (!requiredResult.isValid) return requiredResult;
      return validateLength(value, 20, 2000, 'Job description');
    })(jobData.description),
    () => createFieldValidator('budget', () => 
      validateBudgetRange(jobData.budgetMin, jobData.budgetMax)
    )(null),
    () => createFieldValidator('vehicleMake', (value) => 
      validateRequired(value, 'Vehicle make')
    )(jobData.vehicleMake),
    () => createFieldValidator('vehicleModel', (value) => 
      validateRequired(value, 'Vehicle model')
    )(jobData.vehicleModel),
    () => createFieldValidator('vehicleYear', (value) => 
      validateVehicleYear(value)
    )(jobData.vehicleYear),
    () => createFieldValidator('location', (value) => 
      validateRequired(value, 'Location')
    )(jobData.location),
  ]);
};

/**
 * Validate user registration form
 */
export const validateRegistrationForm = (userData: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}): FormValidationResult => {
  return validateForm([
    () => createFieldValidator('firstName', (value) => 
      validateName(value, 'First name')
    )(userData.firstName),
    () => createFieldValidator('lastName', (value) => 
      validateName(value, 'Last name')
    )(userData.lastName),
    () => createFieldValidator('email', (value) => 
      validateEmail(value)
    )(userData.email),
    () => createFieldValidator('phone', (value) => 
      validatePhoneNumber(value)
    )(userData.phone),
    () => createFieldValidator('password', (value) => 
      validatePassword(value)
    )(userData.password),
    () => createFieldValidator('confirmPassword', (value) => 
      validatePasswordConfirmation(userData.password, value)
    )(userData.confirmPassword),
  ]);
};

// ================== EXPORT COMMON VALIDATORS ==================

/**
 * Common validators for easy import
 */
export const validators = {
  required: validateRequired,
  email: validateEmail,
  password: validatePassword,
  phone: validatePhoneNumber,
  name: validateName,
  url: validateURL,
  fileSize: validateFileSize,
  fileType: validateFileType,
  rating: validateRating,
  budget: validateBudgetRange,
  coordinates: validateCoordinates,
} as const;