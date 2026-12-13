// Stand-in rules. Replace with the launcher's shared/validation file so both match.
export const validateEmail = (v: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? null : 'Enter a valid email address.';
export const validateUsername = (v: string) =>
  /^[A-Za-z0-9_]{3,20}$/.test(v.trim()) ? null : 'Use 3–20 letters, numbers or underscores.';
export const validatePassword = (v: string) =>
  v.length >= 8 ? null : 'Use at least 8 characters.';
export const isVerificationCode = (v: string) => /^\d{6}$/.test(v);
