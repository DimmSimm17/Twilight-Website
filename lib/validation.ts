export function validateEmail(value: string): string | null {
  const email = value.trim();
  if (!email) return 'Enter your email address.';
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return 'Enter a valid email address.';
  }
  return null;
}

export function validateUsername(value: string): string | null {
  // Single spaces are allowed between words, not at the start or end.
  if (!/^(?=.{3,20}$)[A-Za-z0-9_]+( [A-Za-z0-9_]+)*$/.test(value)) {
    return 'Use 3 to 20 letters, numbers, underscores or single spaces.';
  }
  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length < 10) return 'Use at least 10 characters.';
  if (value.length > 128) return 'Use 128 characters or fewer.';
  return null;
}

export function isVerificationCode(value: string): boolean {
  return /^\d{6}$/.test(value);
}
