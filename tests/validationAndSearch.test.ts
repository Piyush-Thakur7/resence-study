import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SUBJECTS as BCA_SUBJECTS } from '../src/data/syllabus';
import { searchSubjects } from '../src/lib/subjectSearch';
import { useDebouncedValue } from '../src/lib/useDebouncedValue';
import {
  validateDegree,
  validateDisplayName,
  validateEmailAddress,
  validatePageJump,
  validateSemester,
} from '../src/lib/validation';
import { hasPermission, resolveUserRole } from '../src/lib/rbac';

describe('Form validation helpers', () => {
  it('validates display names with clear student-friendly errors', () => {
    expect(validateDisplayName('').valid).toBe(false);
    expect(validateDisplayName('A').valid).toBe(false);
    expect(validateDisplayName('<script>').valid).toBe(false);
    expect(validateDisplayName('Piyush Singh').valid).toBe(true);
  });

  it('validates semester, degree, email, and PDF page jumps', () => {
    expect(validateSemester(0).valid).toBe(false);
    expect(validateSemester(9).valid).toBe(false);
    expect(validateSemester(3).valid).toBe(true);

    expect(validateDegree('bca')).toBe(true);
    expect(validateDegree('bba')).toBe(true);
    expect(validateDegree('mba')).toBe(false);

    expect(validatePageJump('', 52).valid).toBe(false);
    expect(validatePageJump('abc', 52).valid).toBe(false);
    expect(validatePageJump('53', 52).valid).toBe(false);
    expect(validatePageJump('12', 52)).toEqual({ valid: true, error: null, page: 12 });

    expect(validateEmailAddress('bad-email').valid).toBe(false);
    expect(validateEmailAddress('student@resence.in').valid).toBe(true);
  });
});

describe('Intelligent subject search & debouncing', () => {
  it('resolves common student acronyms and compact subject codes', () => {
    const dbms = searchSubjects(BCA_SUBJECTS, 'DBMS');
    expect(dbms[0]?.subject.id).toBe('bca-3002t');

    const compactCode = searchSubjects(BCA_SUBJECTS, 'BCA3002T');
    expect(compactCode[0]?.subject.id).toBe('bca-3002t');

    const os = searchSubjects(BCA_SUBJECTS, 'OS');
    expect(os.some((m) => m.subject.id === 'bca-2003t')).toBe(true);
  });

  it('debounces rapid typing and clears immediately when emptied', () => {
    vi.useFakeTimers();
    try {
      const { result, rerender } = renderHook(
        ({ q }) => useDebouncedValue(q, 180),
        { initialProps: { q: '' } }
      );
      expect(result.current).toBe('');

      rerender({ q: 'DB' });
      expect(result.current).toBe('');

      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(result.current).toBe('');

      rerender({ q: 'DBMS' });
      act(() => {
        vi.advanceTimersByTime(180);
      });
      expect(result.current).toBe('DBMS');

      // Clearing resets immediately without waiting for timer
      rerender({ q: '' });
      expect(result.current).toBe('');
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Role-Based Access Control (RBAC)', () => {
  it('resolves guest, student, and verified admin roles accurately', () => {
    expect(resolveUserRole(null)).toBe('guest');
    expect(hasPermission('guest', 'study:read')).toBe(true);
    expect(hasPermission('guest', 'admin:analytics')).toBe(false);

    expect(resolveUserRole({ email: 'student@college.edu', emailVerified: true })).toBe('student');
    expect(hasPermission('student', 'profile:sync')).toBe(true);
    expect(hasPermission('student', 'admin:blocklist')).toBe(false);

    // Unverified admin email must NOT get admin privileges
    expect(resolveUserRole({ email: 'piyushsinghskd121@gmail.com', emailVerified: false })).toBe('student');
    expect(resolveUserRole({ email: 'piyushsinghskd121@gmail.com', emailVerified: true })).toBe('admin');
    expect(hasPermission('admin', 'admin:blocklist')).toBe(true);
  });
});
