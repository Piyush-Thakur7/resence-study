import type { DegreeKey } from './firebase';

export interface FieldValidationResult {
  valid: boolean;
  error: string | null;
}

export function validateDisplayName(raw: string): FieldValidationResult {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Please enter your name so we can personalize your dashboard.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Name must be at least 2 characters long.' };
  }
  if (trimmed.length > 80) {
    return { valid: false, error: 'Name must be 80 characters or fewer.' };
  }
  if (/[<>]/.test(trimmed)) {
    return { valid: false, error: 'Name cannot contain angle brackets (< or >).' };
  }
  return { valid: true, error: null };
}

export function validateSemester(sem: number): FieldValidationResult {
  if (!Number.isInteger(sem) || sem < 1 || sem > 8) {
    return { valid: false, error: 'Choose a valid semester between 1 and 8.' };
  }
  return { valid: true, error: null };
}

export function validateDegree(degree: string): degree is DegreeKey {
  return degree === 'bca' || degree === 'bba';
}

export function validatePageJump(
  raw: string,
  totalPages: number
): FieldValidationResult & { page?: number } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { valid: false, error: 'Enter a page number.' };
  }
  if (!/^\d+$/.test(trimmed)) {
    return { valid: false, error: 'Page number must contain digits only.' };
  }
  const page = Number(trimmed);
  if (page < 1 || page > totalPages) {
    return {
      valid: false,
      error: `Enter a page between 1 and ${totalPages}.`,
    };
  }
  return { valid: true, error: null, page };
}

export function validateEmailAddress(raw: string): FieldValidationResult {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) {
    return { valid: false, error: 'Email address is required.' };
  }
  if (trimmed.length > 254 || !/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(trimmed)) {
    return { valid: false, error: 'Enter a valid email address (e.g. student@example.com).' };
  }
  return { valid: true, error: null };
}
