const EMAIL_RE = /^\S+@\S+\.\S+$/;

export function validateEmail(value) {
  if (!value) return 'Email is required';
  if (!EMAIL_RE.test(value)) return 'Enter a valid email address';
  return '';
}

export function validatePassword(value, { minLength = 6 } = {}) {
  if (!value) return 'Password is required';
  if (value.length < minLength) return `Password must be at least ${minLength} characters`;
  return '';
}

export function validateRequired(value, label = 'This field') {
  if (!value || !String(value).trim()) return `${label} is required`;
  return '';
}

export function validatePositiveNumber(value, label = 'This field') {
  if (value === '' || value === null || value === undefined) return `${label} is required`;
  if (Number.isNaN(Number(value)) || Number(value) <= 0) return `${label} must be a positive number`;
  return '';
}
