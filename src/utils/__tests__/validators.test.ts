import {
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhoneNumber,
  validateName,
  validateFileType,
  validateFileSize,
  validateBudgetRange,
  validateForm
} from '../validators';
import { ERROR_MESSAGES } from '../constants';

describe('Validators', () => {
  describe('validateEmail', () => {
    test('should validate correct email addresses', () => {
      const validEmails = [
        'test@example.com',
        'user.name@domain.co.uk',
        'admin+tag@company.org',
        'support@upworkmech.ng'
      ];

      validEmails.forEach(email => {
        const result = validateEmail(email);
        expect(result.isValid).toBe(true);
        expect(result.error).toBeUndefined();
      });
    });

    test('should reject invalid email addresses', () => {
      const invalidEmails = [
        'invalid-email',
        '@domain.com',
        'user@',
        'user..double@domain.com',
        '.user@domain.com',
        'user@domain..com'
      ];

      invalidEmails.forEach(email => {
        const result = validateEmail(email);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    test('should require email', () => {
      const result = validateEmail('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Email is required');
    });

    test('should handle consecutive dots', () => {
      const result = validateEmail('user..name@domain.com');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Email cannot contain consecutive dots');
    });

    test('should validate email length limits', () => {
      const longLocalPart = 'a'.repeat(65) + '@domain.com';
      const result = validateEmail(longLocalPart);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Email local part cannot exceed 64 characters');
    });
  });

  describe('validatePassword', () => {
    test('should validate strong passwords', () => {
      const validPasswords = [
        'StrongP@ss123',
        'MySecure!Pass456',
        'Complex$Word789'
      ];

      validPasswords.forEach(password => {
        const result = validatePassword(password);
        expect(result.isValid).toBe(true);
        expect(result.error).toBeUndefined();
      });
    });

    test('should reject weak passwords', () => {
      const weakPasswords = [
        'weak',
        'nouppercase123!',
        'NOLOWERCASE123!',
        'NoNumbers!',
        'NoSpecialChars123'
      ];

      weakPasswords.forEach(password => {
        const result = validatePassword(password);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    test('should require password', () => {
      const result = validatePassword('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password is required');
    });

    test('should validate minimum length', () => {
      const result = validatePassword('Short1!');
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('must be at least 8 characters long');
    });
  });

  describe('validatePasswordConfirmation', () => {
    test('should validate matching passwords', () => {
      const password = 'StrongP@ss123';
      const result = validatePasswordConfirmation(password, password);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('should reject non-matching passwords', () => {
      const result = validatePasswordConfirmation('Password1!', 'DifferentP@ss2');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Passwords do not match');
    });

    test('should require confirmation password', () => {
      const result = validatePasswordConfirmation('Password1!', '');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Password confirmation is required');
    });
  });

  describe('validatePhoneNumber', () => {
    test('should validate Nigerian phone numbers', () => {
      const validNumbers = [
        '+2348012345678',
        '08012345678',
        '8012345678',
        '+234 801 234 5678',
        '0801 234 5678'
      ];

      validNumbers.forEach(phone => {
        const result = validatePhoneNumber(phone);
        expect(result.isValid).toBe(true);
        expect(result.error).toBeUndefined();
      });
    });

    test('should reject invalid Nigerian phone numbers', () => {
      const invalidNumbers = [
        '1234567890',
        '+1234567890',
        '080123456',  // Too short
        '08012345678901',  // Too long
        '+44123456789'  // Wrong country code
      ];

      invalidNumbers.forEach(phone => {
        const result = validatePhoneNumber(phone);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    test('should require phone number', () => {
      const result = validatePhoneNumber('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Phone number is required');
    });
  });

  describe('validateName', () => {
    test('should validate proper names', () => {
      const validNames = [
        'John',
        'Mary-Jane',
        "O'Connor",
        'José'
      ];

      validNames.forEach(name => {
        const result = validateName(name);
        expect(result.isValid).toBe(true);
        expect(result.error).toBeUndefined();
      });
    });

    test('should reject invalid names', () => {
      const invalidNames = [
        'J',  // Too short
        'a'.repeat(51),  // Too long
        '123John',  // Contains numbers
        'John@Smith'  // Invalid characters
      ];

      invalidNames.forEach(name => {
        const result = validateName(name);
        expect(result.isValid).toBe(false);
        expect(result.error).toBeDefined();
      });
    });

    test('should require name', () => {
      const result = validateName('');
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Name is required');
    });

    test('should use custom field name in error', () => {
      const result = validateName('', 'First Name');
      expect(result.error).toBe('First Name is required');
    });
  });

  describe('validateFileType', () => {
    test('should validate correct file types', () => {
      const imageFile = new File([''], 'test.jpg', { type: 'image/jpeg' });
      const result = validateFileType(imageFile, ['image/jpeg', 'image/png']);
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('should reject invalid file types', () => {
      const textFile = new File([''], 'test.txt', { type: 'text/plain' });
      const result = validateFileType(textFile, ['image/jpeg', 'image/png']);
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('Invalid file type');
    });

    test('should require file', () => {
      const result = validateFileType(null as any, ['image/jpeg']);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File is required');
    });
  });

  describe('validateFileSize', () => {
    test('should validate file within size limit', () => {
      // Create a small file (1KB)
      const smallFile = new File(['x'.repeat(1024)], 'test.txt', { type: 'text/plain' });
      const result = validateFileSize(smallFile, 5); // 5MB limit
      
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('should reject file exceeding size limit', () => {
      // Create a larger file (6MB worth of data)
      const largeFile = new File(['x'.repeat(6 * 1024 * 1024)], 'large.txt', { type: 'text/plain' });
      const result = validateFileSize(largeFile, 5); // 5MB limit
      
      expect(result.isValid).toBe(false);
      expect(result.error).toContain('must not exceed 5MB');
    });

    test('should require file', () => {
      const result = validateFileSize(null as any, 5);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('File is required');
    });
  });

  describe('validateBudgetRange', () => {
    test('should validate proper budget ranges', () => {
      const result = validateBudgetRange(5000, 15000);
      expect(result.isValid).toBe(true);
      expect(result.error).toBeUndefined();
    });

    test('should reject negative budgets', () => {
      const result = validateBudgetRange(-1000, 5000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Budget cannot be negative');
    });

    test('should reject min > max budget', () => {
      const result = validateBudgetRange(10000, 5000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Minimum budget cannot be greater than maximum');
    });

    test('should reject budget below minimum threshold', () => {
      const result = validateBudgetRange(500, 1000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Minimum budget must be at least ₦1,000');
    });

    test('should reject budget above maximum threshold', () => {
      const result = validateBudgetRange(5000, 15000000);
      expect(result.isValid).toBe(false);
      expect(result.error).toBe('Maximum budget cannot exceed ₦10,000,000');
    });
  });

  describe('validateForm', () => {
    test('should validate all fields successfully', () => {
      const validations = [
        () => ({ field: 'email', isValid: true }),
        () => ({ field: 'password', isValid: true })
      ];

      const result = validateForm(validations);
      expect(result.isValid).toBe(true);
      expect(Object.keys(result.errors)).toHaveLength(0);
    });

    test('should collect all validation errors', () => {
      const validations = [
        () => ({ field: 'email', isValid: false, error: 'Invalid email' }),
        () => ({ field: 'password', isValid: false, error: 'Weak password' })
      ];

      const result = validateForm(validations);
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBe('Invalid email');
      expect(result.errors.password).toBe('Weak password');
      expect(result.fieldErrors).toHaveLength(2);
    });

    test('should handle mixed validation results', () => {
      const validations = [
        () => ({ field: 'email', isValid: true }),
        () => ({ field: 'password', isValid: false, error: 'Weak password' }),
        () => ({ field: 'phone', isValid: true })
      ];

      const result = validateForm(validations);
      expect(result.isValid).toBe(false);
      expect(result.errors.password).toBe('Weak password');
      expect(Object.keys(result.errors)).toHaveLength(1);
      expect(result.fieldErrors).toHaveLength(3);
    });
  });

  describe('ERROR_MESSAGES constant', () => {
    test('should contain all required error messages', () => {
      expect(ERROR_MESSAGES.NETWORK_ERROR).toBeDefined();
      expect(ERROR_MESSAGES.SERVER_ERROR).toBeDefined();
      expect(ERROR_MESSAGES.INVALID_CREDENTIALS).toBeDefined();
      expect(ERROR_MESSAGES.REQUIRED_FIELD).toBeDefined();
      expect(ERROR_MESSAGES.FILE_TOO_LARGE).toBeDefined();
      expect(ERROR_MESSAGES.SOMETHING_WENT_WRONG).toBeDefined();
    });

    test('should have meaningful error messages', () => {
      expect(ERROR_MESSAGES.NETWORK_ERROR).toContain('Network error');
      expect(ERROR_MESSAGES.INVALID_CREDENTIALS).toContain('Invalid email or password');
      expect(ERROR_MESSAGES.REQUIRED_FIELD).toContain('required');
    });
  });
});
