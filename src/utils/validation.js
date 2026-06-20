/**
 * CarbonMind Form Validation Utilities
 */

export const validateEmail = (email) => {
  if (!email) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) return 'Invalid email address format';
  return null;
};

export const validatePassword = (password) => {
  if (!password) return 'Password is required';
  if (password.length < 6) return 'Password must be at least 6 characters long';
  return null;
};

export const validateProfileName = (name) => {
  if (!name || name.trim() === '') return 'Name cannot be blank';
  if (name.length > 50) return 'Name cannot exceed 50 characters';
  return null;
};

export const validateCalculatorInputs = (inputs) => {
  const errors = {};

  if (inputs.transportDistance !== undefined) {
    const dist = Number(inputs.transportDistance);
    if (isNaN(dist) || dist < 0) {
      errors.transportDistance = 'Weekly travel distance must be a positive number';
    } else if (dist > 2000) {
      errors.transportDistance = 'Weekly travel distance cannot exceed 2000 miles';
    }
  }

  if (inputs.electricityKwh !== undefined) {
    const kwh = Number(inputs.electricityKwh);
    if (isNaN(kwh) || kwh < 0) {
      errors.electricityKwh = 'Monthly power consumption must be a positive number';
    } else if (kwh > 5000) {
      errors.electricityKwh = 'Monthly power consumption cannot exceed 5000 kWh';
    }
  }

  if (inputs.waterGallons !== undefined) {
    const gal = Number(inputs.waterGallons);
    if (isNaN(gal) || gal < 0) {
      errors.waterGallons = 'Daily water consumption must be a positive number';
    } else if (gal > 1000) {
      errors.waterGallons = 'Daily water consumption cannot exceed 1000 gallons';
    }
  }

  return Object.keys(errors).length > 0 ? errors : null;
};
