import { describe, it, expect } from 'vitest';
import { 
  validateEmail, 
  validatePassword, 
  validateProfileName, 
  validateCalculatorInputs 
} from '../utils/validation';

describe('Form Input Validation Suite', () => {

  describe('Email Validations', () => {
    it('should identify empty inputs as invalid', () => {
      expect(validateEmail('')).toBe('Email is required');
    });

    it('should flag emails missing an @ symbol', () => {
      expect(validateEmail('userdomain.com')).toBe('Invalid email address format');
    });

    it('should accept properly formatted email addresses', () => {
      expect(validateEmail('eco.champion@gmail.com')).toBeNull();
    });
  });

  describe('Password Validations', () => {
    it('should identify empty inputs as invalid', () => {
      expect(validatePassword('')).toBe('Password is required');
    });

    it('should reject passwords shorter than 6 characters', () => {
      expect(validatePassword('abc12')).toBe('Password must be at least 6 characters long');
    });

    it('should accept passwords with 6 or more characters', () => {
      expect(validatePassword('super-secret-password-123')).toBeNull();
    });
  });

  describe('Profile Name Validations', () => {
    it('should flag blank names', () => {
      expect(validateProfileName('   ')).toBe('Name cannot be blank');
    });

    it('should reject names longer than 50 characters', () => {
      const longName = 'a'.repeat(51);
      expect(validateProfileName(longName)).toBe('Name cannot exceed 50 characters');
    });
  });

  describe('Calculator Range Validations', () => {
    it('should flag negative distances or consumption levels', () => {
      const badInputs = {
        transportDistance: -10,
        electricityKwh: 200,
        waterGallons: 50
      };
      const errors = validateCalculatorInputs(badInputs);
      expect(errors).toBeDefined();
      expect(errors.transportDistance).toBe('Weekly travel distance must be a positive number');
    });

    it('should flag extremely high unrealistic values to prevent decimal overflow', () => {
      const extremeInputs = {
        transportDistance: 500,
        electricityKwh: 9999, // Max allowed is 5000
        waterGallons: 50
      };
      const errors = validateCalculatorInputs(extremeInputs);
      expect(errors).toBeDefined();
      expect(errors.electricityKwh).toBe('Monthly power consumption cannot exceed 5000 kWh');
    });

    it('should return null when all values are valid', () => {
      const goodInputs = {
        transportDistance: 150,
        electricityKwh: 300,
        waterGallons: 60
      };
      expect(validateCalculatorInputs(goodInputs)).toBeNull();
    });
  });
});
