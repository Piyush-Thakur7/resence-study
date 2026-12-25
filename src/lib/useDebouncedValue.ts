import { useEffect, useState } from 'react';

/**
 * Debounces a rapidly changing value (such as search input text) so heavy
 * filtering does not execute on every keystroke, while clearing immediately
 * when the user empties the input.
 */
export function useDebouncedValue<T>(value: T, delayMs = 180): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  if (typeof value === 'string' && value.trim() === '') {
    return value;
  }
  return debounced;
}
