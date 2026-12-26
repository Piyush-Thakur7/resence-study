import type { FlowchartSpec } from '../components/FlowchartDiagram';

export type CProgramCategory = 'number' | 'array' | 'matrix';

export interface SampleIO {
  label: string;
  input: string;
  output: string;
}

export interface CProgramEntry {
  id: string;
  number: number;
  category: CProgramCategory;
  title: string;
  unitRef: string;
  problemStatement: string;
  logic: string;
  digitNote?: string;
  algorithm: string[];
  flowchart: FlowchartSpec;
  code: string;
  sampleIO: SampleIO[];
  edgeCases: string[];
}

export interface UnitLessonFlowchart {
  id: string;
  tag: string;
  summary: string;
  algorithm: string[];
  spec: FlowchartSpec;
}

/**
 * Core Unit II flowcharts embedded directly inside the BCA 1004T Notes tab
 * alongside Unit II (Structured Programming, Selection, Repetition & Nesting).
 */
export const UNIT2_LESSON_FLOWCHARTS: UnitLessonFlowchart[] = [
  {
    id: 'u2-sequence',
    tag: 'Sequence Structure',
    summary: 'Statements execute strictly one after another from top to bottom without branching or repetition.',
    algorithm: [
      'Start.',
      'Read two numbers a and b.',
      'Compute sum = a + b.',
      'Display sum.',
      'Stop.',
    ],
    spec: {
      kind: 'sequence',
      title: 'Sequence: Sum of Two Numbers',
      input: 'Input a, b',
      steps: ['sum = a + b'],
      output: 'Display sum',
    },
  },
  {
    id: 'u2-selection',
    tag: 'Selection (If-Else)',
    summary: 'Evaluates a Boolean condition inside a Diamond symbol and follows either the YES or NO branch.',
    algorithm: [
      'Start.',
      'Input integer N.',
      'Check condition: is N % 2 == 0?',
      'If YES, display "Even Number"; otherwise (NO), display "Odd Number".',
      'Stop.',
    ],
    spec: {
      kind: 'if-else',
      title: 'Selection: Check Even or Odd Number',
      input: 'Input Number N',
      condition: 'If N % 2 == 0',
      yesBox: 'Display "Even Number"',
      noBox: 'Display "Odd Number"',
    },
  },
  {
    id: 'u2-repetition',
    tag: 'Repetition (While Loop)',
    summary: 'Entry-controlled loop checks the condition before every iteration and repeats until the condition becomes false.',
    algorithm: [
      'Start.',
      'Input positive integer N.',
      'Initialize sum = 0, i = 1.',
      'While i <= N: set sum = sum + i and increment i = i + 1.',
      'Display sum and Stop.',
    ],
    spec: {
      kind: 'loop',
      title: 'Repetition: Sum of First N Natural Numbers',
      input: 'Input N',
      init: 'sum = 0, i = 1',
      condition: 'Is i <= N?',
      body: 'sum = sum + i',
      update: 'i = i + 1',
      output: 'Display sum',
    },
  },
  {
    id: 'u2-nested',
    tag: 'Nested Loop',
    summary: 'An inner loop completes all its columns for every single row of the outer loop — essential for 2D patterns and matrices.',
    algorithm: [
      'Start.',
      'Input number of rows N.',
      'Outer loop: for i = 1 to N.',
      'Inner loop: for j = 1 to i, print "*" then print newline after inner loop.',
      'Stop.',
    ],
    spec: {
      kind: 'nested-loop',
      title: 'Nested Loop: Right-Triangle Star Pattern',
      input: 'Input rows N',
      outerCondition: 'i <= N?',
      innerCondition: 'j <= i?',
      innerBody: 'Print "*" and j = j + 1',
      output: 'Pattern Complete',
    },
  },
];

export const C_PROGRAM_CATEGORIES: { key: CProgramCategory | 'all'; label: string }[] = [
  { key: 'all', label: 'All Programs (20)' },
  { key: 'number', label: 'Number-Based (11)' },
  { key: 'array', label: 'Array-Based (5)' },
  { key: 'matrix', label: 'Matrix-Based (4)' },
];

export const C_PROGRAMS: CProgramEntry[] = [
  // ================= A. NUMBER-BASED PROGRAMS (1–11) =================
  {
    id: 'c-01-palindrome',
    number: 1,
    category: 'number',
    title: 'Palindrome Number',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read an integer from the user and determine whether it reads the same forward and backward (a palindrome number).',
    logic:
      'Preserve the original number in `orig`. Repeatedly extract the rightmost digit using `digit = temp % 10`, append it to `rev` via `rev = rev * 10 + digit`, and discard the extracted digit with `temp = temp / 10`. Once `temp` becomes `0`, compare `rev == orig`.',
    digitNote:
      'Right-to-left vs Left-to-right digit processing: Right-to-left extraction uses `% 10` and `/ 10` in a single pass with O(1) space (ideal for reversing and checking palindromes). Left-to-right extraction first computes the highest power of 10 (`div = 10^(k-1)`) or stores digits in an array/string so you can inspect the leading digit (`n / div`) and trailing digit (`n % 10`) simultaneously from both ends.',
    algorithm: [
      'Start.',
      'Read integer n.',
      'If n < 0, display "Not a Palindrome" and stop (negative sign breaks symmetry).',
      'Set orig = n, temp = n, rev = 0.',
      'Repeat while temp > 0: compute digit = temp % 10, rev = rev * 10 + digit, temp = temp / 10.',
      'If rev == orig, display "Palindrome Number"; else display "Not a Palindrome Number".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-then-branch',
      title: 'Palindrome Number Check',
      input: 'Input n (n >= 0)',
      init: 'orig = n, temp = n, rev = 0',
      loopCondition: 'Is temp > 0?',
      loopBody: 'd = temp % 10; rev = rev*10 + d; temp /= 10',
      checkCondition: 'Is rev == orig?',
      yesOutput: 'Display "Palindrome"',
      noOutput: 'Display "Not Palindrome"',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n, orig, temp, rev = 0;
    printf("Enter an integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n < 0) {
        printf("%lld is NOT a Palindrome number.\\n", n);
        return 0;
    }

    orig = n;
    temp = n;

    /* Right-to-left digit extraction & reversal */
    while (temp > 0) {
        int digit = (int)(temp % 10);
        rev = rev * 10 + digit;
        temp /= 10;
    }

    if (rev == orig) {
        printf("%lld is a Palindrome number.\\n", orig);
    } else {
        printf("%lld is NOT a Palindrome number.\\n", orig);
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Valid Palindrome', input: '12321', output: '12321 is a Palindrome number.' },
      { label: 'Non-Palindrome', input: '1234', output: '1234 is NOT a Palindrome number.' },
      { label: 'Negative Input', input: '-121', output: '-121 is NOT a Palindrome number.' },
    ],
    edgeCases: [
      'n = 0: loop skips, rev = 0 == orig, correctly reports Palindrome.',
      'Single-digit non-negative numbers (0–9): always palindromes.',
      'Negative numbers (e.g. -121): explicitly treated as NOT palindrome due to leading minus sign.',
      'Trailing zeros (e.g. 120): reverses to 21 != 120, correctly NOT palindrome.',
    ],
  },
  {
    id: 'c-02-armstrong',
    number: 2,
    category: 'number',
    title: 'Armstrong Number',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read a non-negative integer and check whether it equals the sum of its own digits each raised to the power of the total number of digits.',
    logic:
      'First count the number of digits `k` (with `k = 1` if `n == 0`). Then extract each digit `d` right-to-left using `% 10`, compute `d^k` using exact integer multiplication (avoiding floating-point `pow()` rounding bugs), accumulate into `sum`, and check `sum == orig`.',
    algorithm: [
      'Start.',
      'Read integer n. If n < 0, display "Not an Armstrong Number" and stop.',
      'Count total digits k in n (if n == 0, set k = 1).',
      'Set temp = n and sum = 0.',
      'While temp > 0: extract digit = temp % 10, compute digit^k using integer multiplication, add to sum, and set temp = temp / 10.',
      'If sum == n, display "Armstrong Number"; else display "Not an Armstrong Number".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-then-branch',
      title: 'Armstrong Number Check',
      input: 'Input n (n >= 0)',
      init: 'Find digit count k; temp = n, sum = 0',
      loopCondition: 'Is temp > 0?',
      loopBody: 'd = temp % 10; sum += d^k; temp /= 10',
      checkCondition: 'Is sum == n?',
      yesOutput: 'Display "Armstrong"',
      noOutput: 'Display "Not Armstrong"',
    },
    code: `#include <stdio.h>

static long long intPow(int base, int exp) {
    long long result = 1;
    for (int i = 0; i < exp; i++) {
        result *= base;
    }
    return result;
}

int main(void) {
    long long n, temp, sum = 0;
    int digits = 0;

    printf("Enter a non-negative integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n < 0) {
        printf("%lld is NOT an Armstrong number.\\n", n);
        return 0;
    }

    temp = n;
    if (temp == 0) {
        digits = 1;
    } else {
        while (temp > 0) {
            digits++;
            temp /= 10;
        }
    }

    temp = n;
    while (temp > 0) {
        int d = (int)(temp % 10);
        sum += intPow(d, digits);
        temp /= 10;
    }

    if (sum == n) {
        printf("%lld is an Armstrong number.\\n", n);
    } else {
        printf("%lld is NOT an Armstrong number.\\n", n);
    }
    return 0;
}`,
    sampleIO: [
      { label: '3-Digit Armstrong', input: '153', output: '153 is an Armstrong number.' },
      { label: '4-Digit Armstrong', input: '9474', output: '9474 is an Armstrong number.' },
      { label: 'Non-Armstrong', input: '123', output: '123 is NOT an Armstrong number.' },
    ],
    edgeCases: [
      'n = 0 and single digits 1–9: 0^1 = 0, d^1 = d, all are valid Armstrong numbers.',
      'Negative numbers: excluded cleanly since Armstrong numbers are defined for non-negative integers.',
      'Exact integer power helper avoids floating-point truncation (e.g. pow(5,3) returning 124.9999 on some compilers).',
    ],
  },
  {
    id: 'c-03-amicable',
    number: 3,
    category: 'number',
    title: 'Amicable Numbers',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read two positive integers and verify whether they form an amicable pair — where the sum of proper divisors of each number equals the other number.',
    logic:
      'For any positive integer `x`, its proper divisors are positive integers strictly less than `x` that divide `x` evenly. Compute `sumA = properDivisorSum(a)` and `sumB = properDivisorSum(b)`. The pair `(a, b)` is amicable if `a != b`, `sumA == b`, and `sumB == a` (classic example: 220 and 284).',
    algorithm: [
      'Start.',
      'Read two integers a and b.',
      'If a <= 0 or b <= 0 or a == b, display "Not Amicable Numbers" and stop.',
      'Compute sumA = sum of all integers i (1 <= i <= a/2) such that a % i == 0.',
      'Compute sumB = sum of all integers j (1 <= j <= b/2) such that b % j == 0.',
      'If sumA == b AND sumB == a, display "Amicable Numbers"; else display "Not Amicable Numbers".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-then-branch',
      title: 'Amicable Numbers Check',
      input: 'Input a, b (a, b > 0, a != b)',
      init: 'sumA = 0, sumB = 0, i = 1',
      loopCondition: 'Find proper divisors of a & b',
      loopBody: 'Add i to sumA if a%i==0; add j to sumB if b%j==0',
      checkCondition: 'sumA == b && sumB == a?',
      yesOutput: 'Display "Amicable Pair"',
      noOutput: 'Display "Not Amicable"',
    },
    code: `#include <stdio.h>

static long long sumProperDivisors(long long x) {
    if (x <= 1) return 0;
    long long sum = 1;
    for (long long i = 2; i * i <= x; i++) {
        if (x % i == 0) {
            sum += i;
            if (i != x / i) {
                sum += x / i;
            }
        }
    }
    return sum;
}

int main(void) {
    long long a, b;
    printf("Enter two positive integers: ");
    if (scanf("%lld %lld", &a, &b) != 2) return 1;

    if (a <= 0 || b <= 0 || a == b) {
        printf("%lld and %lld are NOT Amicable numbers.\\n", a, b);
        return 0;
    }

    long long sumA = sumProperDivisors(a);
    long long sumB = sumProperDivisors(b);

    if (sumA == b && sumB == a) {
        printf("%lld and %lld are Amicable numbers.\\n", a, b);
    } else {
        printf("%lld and %lld are NOT Amicable numbers.\\n", a, b);
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Classic Amicable Pair', input: '220 284', output: '220 and 284 are Amicable numbers.' },
      { label: 'Not Amicable', input: '100 200', output: '100 and 200 are NOT Amicable numbers.' },
      { label: 'Identical Perfect Number', input: '28 28', output: '28 and 28 are NOT Amicable numbers.' },
    ],
    edgeCases: [
      'Equal numbers like (6, 6) or (28, 28) are perfect numbers, NOT distinct amicable pairs (`a != b` enforced).',
      'Zero or negative values are rejected safely.',
      'Checking divisors up to sqrt(x) avoids O(n) slowdown for large inputs like 1184 & 1210 or 2620 & 2924.',
    ],
  },
  {
    id: 'c-04-dec-to-bin',
    number: 4,
    category: 'number',
    title: 'Decimal-to-Binary Conversion',
    unitRef: 'Unit III · Base Conversion',
    problemStatement: 'Convert a non-negative decimal integer (base 10) into its equivalent binary representation (base 2).',
    logic:
      'Repeatedly divide the decimal number by 2, storing each remainder (`n % 2`) in an integer array `bits[]`. Because remainders are produced from least-significant bit (LSB) to most-significant bit (MSB), print the stored array in reverse order.',
    algorithm: [
      'Start.',
      'Read integer n. If n < 0, display error message and stop.',
      'If n == 0, display "0" and stop.',
      'Initialize index count = 0.',
      'While n > 0: store bits[count] = n % 2, increment count, and set n = n / 2.',
      'Print bits[i] for i = count - 1 down to 0.',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Decimal to Binary Conversion',
      input: 'Input decimal n (n >= 0)',
      init: 'count = 0 (if n == 0 print 0)',
      condition: 'Is n > 0?',
      body: 'bits[count++] = n % 2',
      update: 'n = n / 2',
      output: 'Print bits[] in reverse',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n;
    int bits[64];
    int count = 0;

    printf("Enter a non-negative decimal integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n < 0) {
        printf("Invalid input: please enter a non-negative integer.\\n");
        return 0;
    }

    if (n == 0) {
        printf("Binary: 0\\n");
        return 0;
    }

    long long temp = n;
    while (temp > 0) {
        bits[count++] = (int)(temp % 2);
        temp /= 2;
    }

    printf("Binary: ");
    for (int i = count - 1; i >= 0; i--) {
        printf("%d", bits[i]);
    }
    printf("\\n");
    return 0;
}`,
    sampleIO: [
      { label: 'Standard Conversion', input: '25', output: 'Binary: 11001' },
      { label: 'Zero Case', input: '0', output: 'Binary: 0' },
      { label: 'Power of Two', input: '16', output: 'Binary: 10000' },
    ],
    edgeCases: [
      'n = 0: handled explicitly before the while loop so output is "0" instead of blank.',
      'Negative input: prints clear validation message instead of producing negative modulo remainders.',
      'Using an int[64] array prevents decimal-overflow bugs that happen when packing binary into a single `int` variable.',
    ],
  },
  {
    id: 'c-05-prime',
    number: 5,
    category: 'number',
    title: 'Prime Number Check',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read an integer and determine whether it is a prime number (an integer greater than 1 having no positive divisors other than 1 and itself).',
    logic:
      'Numbers <= 1 are never prime. Test trial divisors `i` starting from `2` while `i * i <= n`. If any `i` divides `n` evenly (`n % i == 0`), set `isPrime = 0` and break early. If no divisor is found up to √n, the number is prime.',
    algorithm: [
      'Start.',
      'Read integer n.',
      'If n <= 1, set isPrime = 0; else set isPrime = 1 and i = 2.',
      'While isPrime == 1 and i * i <= n: if n % i == 0, set isPrime = 0; else increment i = i + 1.',
      'If isPrime == 1, display "Prime Number"; else display "Not a Prime Number".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-with-if',
      title: 'Prime Number Check (Trial Division)',
      input: 'Input integer n (n > 1)',
      init: 'isPrime = 1, i = 2',
      loopCondition: 'i * i <= n && isPrime?',
      innerCondition: 'Is n % i == 0?',
      innerYes: 'isPrime = 0',
      loopUpdate: 'i = i + 1',
      output: 'Print Prime / Not Prime',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n;
    int isPrime = 1;

    printf("Enter an integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n <= 1) {
        isPrime = 0;
    } else {
        for (long long i = 2; i * i <= n; i++) {
            if (n % i == 0) {
                isPrime = 0;
                break;
            }
        }
    }

    if (isPrime) {
        printf("%lld is a Prime number.\\n", n);
    } else {
        printf("%lld is NOT a Prime number.\\n", n);
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Prime Input', input: '29', output: '29 is a Prime number.' },
      { label: 'Composite Input', input: '36', output: '36 is NOT a Prime number.' },
      { label: 'Boundary Input (1)', input: '1', output: '1 is NOT a Prime number.' },
    ],
    edgeCases: [
      'n <= 1 (negative numbers, 0, and 1): explicitly marked NOT prime.',
      'n = 2: loop condition `2*2 <= 2` is false, correctly outputs Prime (smallest & only even prime).',
      'Checking up to `i * i <= n` reduces time complexity from O(n) to O(√n).',
    ],
  },
  {
    id: 'c-06-perfect',
    number: 6,
    category: 'number',
    title: 'Perfect Number Check',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read a positive integer and check whether it is a perfect number (equal to the sum of all its positive proper divisors excluding itself).',
    logic:
      'Iterate `i` from `1` to `n / 2`. Whenever `n % i == 0`, add `i` to `sum`. After the loop ends, compare `sum == n`. For example, `28 = 1 + 2 + 4 + 7 + 14`.',
    algorithm: [
      'Start.',
      'Read integer n. If n <= 1, display "Not a Perfect Number" and stop.',
      'Initialize sum = 0 and i = 1.',
      'While i <= n / 2: if n % i == 0, set sum = sum + i; then set i = i + 1.',
      'If sum == n, display "Perfect Number"; else display "Not a Perfect Number".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-with-if',
      title: 'Perfect Number Check',
      input: 'Input integer n (n > 1)',
      init: 'sum = 0, i = 1',
      loopCondition: 'Is i <= n / 2?',
      innerCondition: 'Is n % i == 0?',
      innerYes: 'sum = sum + i',
      loopUpdate: 'i = i + 1',
      output: 'If sum==n Perfect else Not',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n, sum = 0;

    printf("Enter a positive integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n <= 1) {
        printf("%lld is NOT a Perfect number.\\n", n);
        return 0;
    }

    for (long long i = 1; i <= n / 2; i++) {
        if (n % i == 0) {
            sum += i;
        }
    }

    if (sum == n) {
        printf("%lld is a Perfect number.\\n", n);
    } else {
        printf("%lld is NOT a Perfect number.\\n", n);
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Perfect Number', input: '28', output: '28 is a Perfect number.' },
      { label: 'Non-Perfect Number', input: '12', output: '12 is NOT a Perfect number.' },
      { label: 'Boundary Input', input: '1', output: '1 is NOT a Perfect number.' },
    ],
    edgeCases: [
      'n <= 1 (including 0, 1, negatives): 1 has no proper divisors, so it is NOT perfect.',
      'First four perfect numbers are 6, 28, 496, and 8128.',
    ],
  },
  {
    id: 'c-07-factorial',
    number: 7,
    category: 'number',
    title: 'Factorial of a Number',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read a non-negative integer `n` and compute its factorial `n! = 1 × 2 × ... × n` (with `0! = 1`).',
    logic:
      'Reject negative inputs because factorial is undefined for negative integers. Initialize `fact = 1` using `unsigned long long` (safe up to `n = 20`) and multiply by `i` for `i = 1..n`.',
    algorithm: [
      'Start.',
      'Read integer n.',
      'If n < 0, display "Factorial undefined for negative numbers" and stop.',
      'If n > 20, warn of 64-bit integer overflow and stop.',
      'Initialize fact = 1, i = 1.',
      'While i <= n: set fact = fact * i, then i = i + 1.',
      'Display fact and Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Factorial of a Non-Negative Integer',
      input: 'Input n (0 <= n <= 20)',
      init: 'fact = 1, i = 1',
      condition: 'Is i <= n?',
      body: 'fact = fact * i',
      update: 'i = i + 1',
      output: 'Display fact',
    },
    code: `#include <stdio.h>

int main(void) {
    int n;
    unsigned long long fact = 1;

    printf("Enter a non-negative integer (0-20): ");
    if (scanf("%d", &n) != 1) return 1;

    if (n < 0) {
        printf("Factorial is undefined for negative numbers.\\n");
        return 0;
    }
    if (n > 20) {
        printf("Value too large for 64-bit unsigned long long (max n = 20).\\n");
        return 0;
    }

    for (int i = 1; i <= n; i++) {
        fact *= (unsigned long long)i;
    }

    printf("%d! = %llu\\n", n, fact);
    return 0;
}`,
    sampleIO: [
      { label: 'Standard Input', input: '5', output: '5! = 120' },
      { label: 'Zero Boundary', input: '0', output: '0! = 1' },
      { label: 'Negative Input', input: '-4', output: 'Factorial is undefined for negative numbers.' },
    ],
    edgeCases: [
      'n = 0: loop does not execute, returns 0! = 1.',
      'n < 0: rejected with a clear message.',
      'n > 20: guarded because 21! exceeds 64-bit unsigned integer capacity (2^64 - 1).',
    ],
  },
  {
    id: 'c-08-reverse-number',
    number: 8,
    category: 'number',
    title: 'Reverse of a Number',
    unitRef: 'Unit III · Digit Extraction',
    problemStatement: 'Read an integer and compute the number formed by reversing its digits while preserving its sign.',
    logic:
      'Extract each rightmost digit via `digit = temp % 10`, shift previously reversed digits left by multiplying by 10 (`rev = rev * 10 + digit`), and divide `temp` by 10. Handling negative numbers cleanly preserves the minus sign.',
    algorithm: [
      'Start.',
      'Read integer n.',
      'Record sign = (n < 0 ? -1 : 1) and set temp = |n|, rev = 0.',
      'While temp > 0: digit = temp % 10, rev = rev * 10 + digit, temp = temp / 10.',
      'Restore sign: rev = rev * sign.',
      'Display rev and Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Reverse Digits of an Integer',
      input: 'Input integer n',
      init: 'sign = sign(n), temp = |n|, rev = 0',
      condition: 'Is temp > 0?',
      body: 'd = temp % 10; rev = rev*10 + d',
      update: 'temp = temp / 10',
      output: 'Display rev * sign',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n, temp, rev = 0;
    int sign = 1;

    printf("Enter an integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    if (n < 0) {
        sign = -1;
        temp = -n;
    } else {
        temp = n;
    }

    while (temp > 0) {
        int digit = (int)(temp % 10);
        rev = rev * 10 + digit;
        temp /= 10;
    }

    printf("Reversed number: %lld\\n", rev * sign);
    return 0;
}`,
    sampleIO: [
      { label: 'Positive Number', input: '4829', output: 'Reversed number: 9284' },
      { label: 'Negative Number', input: '-305', output: 'Reversed number: -503' },
      { label: 'Trailing Zeros', input: '1200', output: 'Reversed number: 21' },
    ],
    edgeCases: [
      'n = 0: loop skips and prints 0.',
      'Negative integers: sign is preserved cleanly (e.g. -305 → -503).',
      'Trailing zeros (e.g. 1200) drop automatically in integer arithmetic → 21.',
    ],
  },
  {
    id: 'c-09-sum-digits',
    number: 9,
    category: 'number',
    title: 'Sum of Digits',
    unitRef: 'Unit III · Digit Extraction',
    problemStatement: 'Read an integer and calculate the sum of all its decimal digits.',
    logic:
      'Take the absolute value `temp = |n|` so negative numbers sum their digits positively. In each loop iteration, add `temp % 10` to `sum` and shrink `temp = temp / 10` until `temp == 0`.',
    algorithm: [
      'Start.',
      'Read integer n.',
      'Set temp = (n < 0 ? -n : n) and sum = 0.',
      'While temp > 0: add temp % 10 to sum, then set temp = temp / 10.',
      'Display sum and Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Sum of Digits of an Integer',
      input: 'Input integer n',
      init: 'temp = |n|, sum = 0',
      condition: 'Is temp > 0?',
      body: 'sum = sum + (temp % 10)',
      update: 'temp = temp / 10',
      output: 'Display sum',
    },
    code: `#include <stdio.h>

int main(void) {
    long long n, temp;
    int sum = 0;

    printf("Enter an integer: ");
    if (scanf("%lld", &n) != 1) return 1;

    temp = (n < 0) ? -n : n;

    while (temp > 0) {
        sum += (int)(temp % 10);
        temp /= 10;
    }

    printf("Sum of digits of %lld = %d\\n", n, sum);
    return 0;
}`,
    sampleIO: [
      { label: 'Positive Integer', input: '5742', output: 'Sum of digits of 5742 = 18' },
      { label: 'Negative Integer', input: '-908', output: 'Sum of digits of -908 = 17' },
      { label: 'Zero Case', input: '0', output: 'Sum of digits of 0 = 0' },
    ],
    edgeCases: [
      'n = 0: loop skips and reports sum = 0.',
      'Negative inputs: absolute value ensures digit sum is positive rather than negative.',
    ],
  },
  {
    id: 'c-10-fibonacci',
    number: 10,
    category: 'number',
    title: 'Fibonacci Series',
    unitRef: 'Unit II · Iteration & Series',
    problemStatement: 'Read a positive integer `n` and print the first `n` terms of the Fibonacci series starting from 0, 1, 1, 2, 3, 5, ...',
    logic:
      'Maintain two sliding variables `a = 0` and `b = 1`. Repeat `n` times: print `a`, compute `next = a + b`, shift `a = b`, and `b = next`. Iterative generation runs in O(n) time and O(1) space.',
    algorithm: [
      'Start.',
      'Read number of terms n. If n <= 0, display "Enter a positive term count" and stop.',
      'Initialize a = 0, b = 1, i = 1.',
      'While i <= n: display a; compute next = a + b; set a = b, b = next; increment i = i + 1.',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Generate First N Fibonacci Terms',
      input: 'Input number of terms n',
      init: 'a = 0, b = 1, i = 1',
      condition: 'Is i <= n?',
      body: 'Print a; next = a + b; a = b; b = next',
      update: 'i = i + 1',
      output: 'Series Printed',
    },
    code: `#include <stdio.h>

int main(void) {
    int n;
    long long a = 0, b = 1;

    printf("Enter number of Fibonacci terms: ");
    if (scanf("%d", &n) != 1) return 1;

    if (n <= 0) {
        printf("Please enter a positive integer.\\n");
        return 0;
    }

    printf("Fibonacci series: ");
    for (int i = 1; i <= n; i++) {
        printf("%lld%s", a, (i < n) ? " " : "\\n");
        long long next = a + b;
        a = b;
        b = next;
    }
    return 0;
}`,
    sampleIO: [
      { label: '7 Terms', input: '7', output: 'Fibonacci series: 0 1 1 2 3 5 8' },
      { label: 'Single Term', input: '1', output: 'Fibonacci series: 0' },
      { label: 'Zero / Negative', input: '0', output: 'Please enter a positive integer.' },
    ],
    edgeCases: [
      'n <= 0: validated cleanly instead of printing nothing silently.',
      'n = 1: prints only the first term `0`.',
      'Using `long long` avoids 32-bit overflow past the 47th term (safe up to 92 terms).',
    ],
  },
  {
    id: 'c-11-gcd-lcm',
    number: 11,
    category: 'number',
    title: 'GCD and LCM of Two Numbers',
    unitRef: 'Unit III · Problems on Numbers',
    problemStatement: 'Read two integers and compute both their Greatest Common Divisor (GCD / HCF) using Euclid’s algorithm and their Least Common Multiple (LCM).',
    logic:
      'Use absolute values `x = |a|`, `y = |b|`. Repeatedly replace `(x, y)` with `(y, x % y)` until `y == 0`; the remaining `x` is the GCD. Then compute `LCM = (|a| / GCD) * |b|` (dividing before multiplying prevents intermediate overflow).',
    algorithm: [
      'Start.',
      'Read two integers a and b. Take absA = |a|, absB = |b|.',
      'If absA == 0 and absB == 0, display "GCD and LCM undefined for (0, 0)" and stop.',
      'Set x = absA, y = absB.',
      'While y != 0: rem = x % y; x = y; y = rem.',
      'Set gcd = x and lcm = (absA / gcd) * absB.',
      'Display gcd and lcm, then Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'GCD (Euclid) and LCM Calculation',
      input: 'Input a, b (not both 0)',
      init: 'x = |a|, y = |b|',
      condition: 'Is y != 0?',
      body: 'rem = x % y; x = y; y = rem',
      output: 'gcd = x; lcm = (|a|/gcd)*|b|',
    },
    code: `#include <stdio.h>

int main(void) {
    long long a, b;
    printf("Enter two integers: ");
    if (scanf("%lld %lld", &a, &b) != 2) return 1;

    long long absA = (a < 0) ? -a : a;
    long long absB = (b < 0) ? -b : b;

    if (absA == 0 && absB == 0) {
        printf("GCD and LCM are undefined when both numbers are 0.\\n");
        return 0;
    }

    long long x = absA, y = absB;
    while (y != 0) {
        long long rem = x % y;
        x = y;
        y = rem;
    }

    long long gcd = x;
    long long lcm = (absA / gcd) * absB;

    printf("GCD = %lld, LCM = %lld\\n", gcd, lcm);
    return 0;
}`,
    sampleIO: [
      { label: 'Standard Pair', input: '12 18', output: 'GCD = 6, LCM = 36' },
      { label: 'Coprime Pair', input: '7 13', output: 'GCD = 1, LCM = 91' },
      { label: 'One Zero Input', input: '0 15', output: 'GCD = 15, LCM = 0' },
    ],
    edgeCases: [
      'Both inputs 0: guarded against division-by-zero.',
      'One input 0 (e.g. 0 and 15): GCD = 15, LCM = 0.',
      'Negative inputs: converted to absolute values so GCD and LCM are non-negative.',
    ],
  },

  // ================= B. ARRAY-BASED PROGRAMS (12–16) =================
  {
    id: 'c-12-array-sum-avg',
    number: 12,
    category: 'array',
    title: 'Sum and Average of Array Elements',
    unitRef: 'Unit IV · 1D Arrays',
    problemStatement: 'Read `n` numbers into a 1D array, compute the sum of all elements, and calculate their floating-point average.',
    logic:
      'Validate `1 <= n <= 100`. Read elements into `arr[0..n-1]` while accumulating `sum += arr[i]` in `double` precision. Compute `avg = sum / n` and display both.',
    algorithm: [
      'Start.',
      'Read array size n. If n <= 0 or n > 100, display invalid size error and stop.',
      'Initialize sum = 0.0 and i = 0.',
      'While i < n: read arr[i], add arr[i] to sum, and increment i = i + 1.',
      'Compute avg = sum / n.',
      'Display sum and avg, then Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Sum and Average of Array Elements',
      input: 'Input n (1..100) and arr[]',
      init: 'sum = 0, i = 0',
      condition: 'Is i < n?',
      body: 'sum = sum + arr[i]',
      update: 'i = i + 1',
      output: 'Print sum and avg = sum/n',
    },
    code: `#include <stdio.h>

#define MAX_SIZE 100

int main(void) {
    int n;
    double arr[MAX_SIZE], sum = 0.0;

    printf("Enter number of elements (1-%d): ", MAX_SIZE);
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAX_SIZE) {
        printf("Invalid array size.\\n");
        return 0;
    }

    printf("Enter %d numbers: ", n);
    for (int i = 0; i < n; i++) {
        if (scanf("%lf", &arr[i]) != 1) return 1;
        sum += arr[i];
    }

    double avg = sum / n;
    printf("Sum = %.2f, Average = %.2f\\n", sum, avg);
    return 0;
}`,
    sampleIO: [
      { label: 'Positive Integers', input: '5\n10 20 30 40 50', output: 'Sum = 150.00, Average = 30.00' },
      { label: 'Mixed / Negative Values', input: '4\n-5 10 15 0', output: 'Sum = 20.00, Average = 5.00' },
    ],
    edgeCases: [
      'n <= 0 or n > MAX_SIZE: rejected safely to prevent division-by-zero and buffer overflow.',
      'Single element (n = 1): Sum and Average both equal arr[0].',
      'Negative and fractional values: supported via `double`.',
    ],
  },
  {
    id: 'c-13-array-min-max',
    number: 13,
    category: 'array',
    title: 'Largest and Smallest Element in an Array',
    unitRef: 'Unit IV · 1D Arrays',
    problemStatement: 'Read `n` integers into a 1D array and find both the maximum (largest) and minimum (smallest) elements in a single pass.',
    logic:
      'Initialize BOTH `max = arr[0]` and `min = arr[0]` (never initialize to `0`, which fails if all numbers are negative!). Loop from `i = 1` to `n - 1`, updating `max` when `arr[i] > max` and `min` when `arr[i] < min`.',
    algorithm: [
      'Start.',
      'Read array size n (1 <= n <= 100) and elements arr[0..n-1].',
      'Initialize max = arr[0], min = arr[0], i = 1.',
      'While i < n: if arr[i] > max, set max = arr[i]; if arr[i] < min, set min = arr[i]; increment i = i + 1.',
      'Display max and min, then Stop.',
    ],
    flowchart: {
      kind: 'loop-with-if',
      title: 'Find Largest and Smallest in Array',
      input: 'Input n and arr[0..n-1]',
      init: 'max = arr[0], min = arr[0], i = 1',
      loopCondition: 'Is i < n?',
      innerCondition: 'arr[i] > max or < min?',
      innerYes: 'Update max / min',
      loopUpdate: 'i = i + 1',
      output: 'Display max and min',
    },
    code: `#include <stdio.h>

#define MAX_SIZE 100

int main(void) {
    int n, arr[MAX_SIZE];

    printf("Enter number of elements (1-%d): ", MAX_SIZE);
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAX_SIZE) {
        printf("Invalid array size.\\n");
        return 0;
    }

    printf("Enter %d integers: ", n);
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int max = arr[0];
    int min = arr[0];

    for (int i = 1; i < n; i++) {
        if (arr[i] > max) max = arr[i];
        if (arr[i] < min) min = arr[i];
    }

    printf("Largest = %d, Smallest = %d\\n", max, min);
    return 0;
}`,
    sampleIO: [
      { label: 'Mixed Values', input: '6\n14 -3 99 0 42 -18', output: 'Largest = 99, Smallest = -18' },
      { label: 'All Negative Values', input: '3\n-20 -5 -45', output: 'Largest = -5, Smallest = -45' },
    ],
    edgeCases: [
      'All negative elements: works accurately because `max` and `min` start from `arr[0]`, not `0`.',
      'Single element (n = 1): Largest and Smallest both equal `arr[0]`.',
      'All identical elements: returns that value for both max and min.',
    ],
  },
  {
    id: 'c-14-array-reverse',
    number: 14,
    category: 'array',
    title: 'Reverse an Array (In-Place)',
    unitRef: 'Unit IV · 1D Arrays',
    problemStatement: 'Read `n` integers into a 1D array and reverse the array elements in-place without allocating a second array.',
    logic:
      'Place two index pointers at opposite ends: `left = 0` and `right = n - 1`. While `left < right`, swap `arr[left]` and `arr[right]` using a temporary variable, then move inward (`left++`, `right--`). Runs in O(n) time and O(1) extra space.',
    algorithm: [
      'Start.',
      'Read array size n (1 <= n <= 100) and elements arr[0..n-1].',
      'Initialize left = 0 and right = n - 1.',
      'While left < right: swap arr[left] and arr[right]; increment left; decrement right.',
      'Display all elements of the reversed array arr[0..n-1].',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop',
      title: 'Reverse an Array In-Place',
      input: 'Input n and arr[0..n-1]',
      init: 'left = 0, right = n - 1',
      condition: 'Is left < right?',
      body: 'Swap arr[left] and arr[right]',
      update: 'left++, right--',
      output: 'Display reversed arr[]',
    },
    code: `#include <stdio.h>

#define MAX_SIZE 100

int main(void) {
    int n, arr[MAX_SIZE];

    printf("Enter number of elements (1-%d): ", MAX_SIZE);
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAX_SIZE) {
        printf("Invalid array size.\\n");
        return 0;
    }

    printf("Enter %d integers: ", n);
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    int left = 0, right = n - 1;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }

    printf("Reversed array: ");
    for (int i = 0; i < n; i++) {
        printf("%d%s", arr[i], (i < n - 1) ? " " : "\\n");
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Odd Length', input: '5\n10 20 30 40 50', output: 'Reversed array: 50 40 30 20 10' },
      { label: 'Even Length', input: '4\n1 2 3 4', output: 'Reversed array: 4 3 2 1' },
    ],
    edgeCases: [
      'n = 1: `left < right` is false, single element remains unchanged.',
      'Odd length arrays: middle element stays in place automatically.',
      'Invalid n <= 0 or n > 100: handled cleanly before accessing array bounds.',
    ],
  },
  {
    id: 'c-15-linear-search',
    number: 15,
    category: 'array',
    title: 'Linear (Sequential) Search',
    unitRef: 'Unit IV · Searching Algorithms',
    problemStatement: 'Read `n` elements into an array and a target `key`, then search sequentially to report the 0-based index (and 1-based position) of the first match or state that the key was not found.',
    logic:
      'Initialize `foundIndex = -1`. Traverse `arr[i]` from `i = 0` to `n - 1`. If `arr[i] == key`, store `foundIndex = i` and `break`. Works on both sorted and unsorted arrays in O(n) worst-case time.',
    algorithm: [
      'Start.',
      'Read array size n (1 <= n <= 100), elements arr[0..n-1], and search target key.',
      'Initialize foundIndex = -1, i = 0.',
      'While i < n: if arr[i] == key, set foundIndex = i and exit loop; else set i = i + 1.',
      'If foundIndex != -1, display found index & position; else display "Element not found".',
      'Stop.',
    ],
    flowchart: {
      kind: 'loop-with-if',
      title: 'Linear Search in 1D Array',
      input: 'Input n, arr[], and key',
      init: 'foundIndex = -1, i = 0',
      loopCondition: 'i < n && foundIndex == -1?',
      innerCondition: 'Is arr[i] == key?',
      innerYes: 'foundIndex = i',
      loopUpdate: 'i = i + 1',
      output: 'Print index or Not Found',
    },
    code: `#include <stdio.h>

#define MAX_SIZE 100

int main(void) {
    int n, key, arr[MAX_SIZE];

    printf("Enter number of elements (1-%d): ", MAX_SIZE);
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAX_SIZE) {
        printf("Invalid array size.\\n");
        return 0;
    }

    printf("Enter %d integers: ", n);
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    printf("Enter element to search: ");
    if (scanf("%d", &key) != 1) return 1;

    int foundIndex = -1;
    for (int i = 0; i < n; i++) {
        if (arr[i] == key) {
            foundIndex = i;
            break;
        }
    }

    if (foundIndex != -1) {
        printf("%d found at index %d (position %d).\\n", key, foundIndex, foundIndex + 1);
    } else {
        printf("%d not found in the array.\\n", key);
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Key Found', input: '5\n12 45 7 23 89\n23', output: '23 found at index 3 (position 4).' },
      { label: 'Key Not Found', input: '4\n5 10 15 20\n99', output: '99 not found in the array.' },
    ],
    edgeCases: [
      'Duplicate keys: returns the first occurrence index because of `break`.',
      'Match at boundary indices (`0` or `n - 1`): verified accurately.',
      'Works on unsorted arrays unlike Binary Search.',
    ],
  },
  {
    id: 'c-16-bubble-sort',
    number: 16,
    category: 'array',
    title: 'Sorting an Array (Bubble Sort)',
    unitRef: 'Unit IV · Sorting Algorithms',
    problemStatement: 'Read `n` integers into a 1D array and sort them in ascending order using Bubble Sort with early-exit optimization.',
    logic:
      'In each outer pass `i`, compare adjacent elements `arr[j]` and `arr[j + 1]` across the unsorted prefix `0 .. n - 2 - i`. Swap whenever `arr[j] > arr[j + 1]` so the largest element bubbles to its final slot. A `swapped` flag stops early in O(n) time if the array is already sorted.',
    algorithm: [
      'Start.',
      'Read array size n (1 <= n <= 100) and elements arr[0..n-1].',
      'Outer loop: for i = 0 to n - 2, set swapped = 0.',
      'Inner loop: for j = 0 to n - 2 - i: if arr[j] > arr[j + 1], swap them and set swapped = 1.',
      'If swapped == 0, break outer loop early (array is already sorted).',
      'Display the sorted array and Stop.',
    ],
    flowchart: {
      kind: 'nested-loop',
      title: 'Bubble Sort (Ascending Order)',
      input: 'Input n and arr[0..n-1]',
      outerCondition: 'Pass i < n - 1?',
      innerCondition: 'j < n - 1 - i?',
      innerBody: 'If arr[j] > arr[j+1] swap; j++',
      output: 'Display sorted arr[]',
    },
    code: `#include <stdio.h>

#define MAX_SIZE 100

int main(void) {
    int n, arr[MAX_SIZE];

    printf("Enter number of elements (1-%d): ", MAX_SIZE);
    if (scanf("%d", &n) != 1 || n <= 0 || n > MAX_SIZE) {
        printf("Invalid array size.\\n");
        return 0;
    }

    printf("Enter %d integers: ", n);
    for (int i = 0; i < n; i++) {
        if (scanf("%d", &arr[i]) != 1) return 1;
    }

    for (int i = 0; i < n - 1; i++) {
        int swapped = 0;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = 1;
            }
        }
        if (!swapped) break;
    }

    printf("Sorted array: ");
    for (int i = 0; i < n; i++) {
        printf("%d%s", arr[i], (i < n - 1) ? " " : "\\n");
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Unsorted Input', input: '5\n64 25 12 22 11', output: 'Sorted array: 11 12 22 25 64' },
      { label: 'With Negatives & Duplicates', input: '5\n3 -1 4 -1 0', output: 'Sorted array: -1 -1 0 3 4' },
    ],
    edgeCases: [
      'Already sorted array: `swapped == 0` breaks after pass 1 in O(n) best-case time.',
      'n = 1: outer loop skips cleanly and outputs the single element.',
      'Handles negative numbers and duplicate values stably (preserves relative order).',
    ],
  },

  // ================= C. MATRIX-BASED PROGRAMS (17–20) =================
  {
    id: 'c-17-matrix-add',
    number: 17,
    category: 'matrix',
    title: 'Matrix Addition',
    unitRef: 'Unit IV · 2D Arrays / Matrices',
    problemStatement: 'Read two 2D matrices A and B of identical order (rows × cols) and compute their element-wise sum matrix `C[i][j] = A[i][j] + B[i][j]`.',
    logic:
      'Matrix addition is defined only when both matrices have the exact same dimensions (`r1 == r2 && c1 == c2`). Validate dimensions first, then use nested loops over rows `i` and columns `j` to compute each cell `C[i][j] = A[i][j] + B[i][j]`.',
    algorithm: [
      'Start.',
      'Read dimensions (r1, c1) for Matrix A and (r2, c2) for Matrix B.',
      'If dimensions are out of bounds (<= 0 or > 10) or r1 != r2 or c1 != c2, display error and stop.',
      'Read elements of Matrix A and Matrix B.',
      'For i = 0 to r1 - 1: for j = 0 to c1 - 1: compute C[i][j] = A[i][j] + B[i][j].',
      'Display Matrix C and Stop.',
    ],
    flowchart: {
      kind: 'nested-loop',
      title: 'Matrix Addition (C = A + B)',
      input: 'Read r, c (r1==r2, c1==c2) & A, B',
      outerCondition: 'Row i < r?',
      innerCondition: 'Col j < c?',
      innerBody: 'C[i][j] = A[i][j] + B[i][j]; j++',
      output: 'Display Matrix C',
    },
    code: `#include <stdio.h>

#define MAX 10

int main(void) {
    int r1, c1, r2, c2;
    int A[MAX][MAX], B[MAX][MAX], C[MAX][MAX];

    printf("Enter rows and cols of Matrix A (1-%d): ", MAX);
    if (scanf("%d %d", &r1, &c1) != 2) return 1;
    printf("Enter rows and cols of Matrix B (1-%d): ", MAX);
    if (scanf("%d %d", &r2, &c2) != 2) return 1;

    if (r1 <= 0 || c1 <= 0 || r1 > MAX || c1 > MAX || r1 != r2 || c1 != c2) {
        printf("Addition not possible: dimensions must be valid and equal.\\n");
        return 0;
    }

    printf("Enter Matrix A (%dx%d):\\n", r1, c1);
    for (int i = 0; i < r1; i++)
        for (int j = 0; j < c1; j++)
            scanf("%d", &A[i][j]);

    printf("Enter Matrix B (%dx%d):\\n", r2, c2);
    for (int i = 0; i < r2; i++)
        for (int j = 0; j < c2; j++)
            scanf("%d", &B[i][j]);

    printf("Sum Matrix (A + B):\\n");
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c1; j++) {
            C[i][j] = A[i][j] + B[i][j];
            printf("%d%s", C[i][j], (j < c1 - 1) ? " " : "\\n");
        }
    }
    return 0;
}`,
    sampleIO: [
      { label: '2×2 Matrices', input: '2 2\n2 2\n1 2 3 4\n5 6 7 8', output: 'Sum Matrix (A + B):\n6 8\n10 12' },
      { label: 'Mismatched Order', input: '2 3\n3 2', output: 'Addition not possible: dimensions must be valid and equal.' },
    ],
    edgeCases: [
      'Mismatched orders (`r1 != r2` or `c1 != c2`): rejected before reading matrix entries.',
      'Dimensions <= 0 or > MAX (10): guarded against out-of-bounds access.',
      'Works for both square and rectangular matrices (e.g. 2×3 + 2×3).',
    ],
  },
  {
    id: 'c-18-matrix-sub',
    number: 18,
    category: 'matrix',
    title: 'Matrix Subtraction',
    unitRef: 'Unit IV · 2D Arrays / Matrices',
    problemStatement: 'Read two 2D matrices A and B of identical order (rows × cols) and compute their difference matrix `C[i][j] = A[i][j] - B[i][j]`.',
    logic:
      'Matrix subtraction requires matching dimensions (`r1 == r2 && c1 == c2`). Note that subtraction is non-commutative (`A - B != B - A`). Use nested row and column loops to compute `C[i][j] = A[i][j] - B[i][j]`.',
    algorithm: [
      'Start.',
      'Read dimensions (r1, c1) for Matrix A and (r2, c2) for Matrix B.',
      'If dimensions are out of bounds (<= 0 or > 10) or r1 != r2 or c1 != c2, display error and stop.',
      'Read elements of Matrix A and Matrix B.',
      'For i = 0 to r1 - 1: for j = 0 to c1 - 1: compute C[i][j] = A[i][j] - B[i][j].',
      'Display Matrix C and Stop.',
    ],
    flowchart: {
      kind: 'nested-loop',
      title: 'Matrix Subtraction (C = A - B)',
      input: 'Read r, c (r1==r2, c1==c2) & A, B',
      outerCondition: 'Row i < r?',
      innerCondition: 'Col j < c?',
      innerBody: 'C[i][j] = A[i][j] - B[i][j]; j++',
      output: 'Display Matrix C',
    },
    code: `#include <stdio.h>

#define MAX 10

int main(void) {
    int r1, c1, r2, c2;
    int A[MAX][MAX], B[MAX][MAX], C[MAX][MAX];

    printf("Enter rows and cols of Matrix A (1-%d): ", MAX);
    if (scanf("%d %d", &r1, &c1) != 2) return 1;
    printf("Enter rows and cols of Matrix B (1-%d): ", MAX);
    if (scanf("%d %d", &r2, &c2) != 2) return 1;

    if (r1 <= 0 || c1 <= 0 || r1 > MAX || c1 > MAX || r1 != r2 || c1 != c2) {
        printf("Subtraction not possible: dimensions must be valid and equal.\\n");
        return 0;
    }

    printf("Enter Matrix A (%dx%d):\\n", r1, c1);
    for (int i = 0; i < r1; i++)
        for (int j = 0; j < c1; j++)
            scanf("%d", &A[i][j]);

    printf("Enter Matrix B (%dx%d):\\n", r2, c2);
    for (int i = 0; i < r2; i++)
        for (int j = 0; j < c2; j++)
            scanf("%d", &B[i][j]);

    printf("Difference Matrix (A - B):\\n");
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c1; j++) {
            C[i][j] = A[i][j] - B[i][j];
            printf("%d%s", C[i][j], (j < c1 - 1) ? " " : "\\n");
        }
    }
    return 0;
}`,
    sampleIO: [
      { label: '2×2 Matrices', input: '2 2\n2 2\n9 5 4 2\n3 7 4 1', output: 'Difference Matrix (A - B):\n6 -2\n0 1' },
      { label: 'Mismatched Order', input: '2 2\n2 3', output: 'Subtraction not possible: dimensions must be valid and equal.' },
    ],
    edgeCases: [
      'Negative differences (e.g. 5 - 7 = -2) and zero entries (4 - 4 = 0) are displayed accurately.',
      'Mismatched dimensions are rejected cleanly before memory reads.',
    ],
  },
  {
    id: 'c-19-matrix-mul',
    number: 19,
    category: 'matrix',
    title: 'Matrix Multiplication',
    unitRef: 'Unit IV · 2D Arrays / Matrices',
    problemStatement: 'Read Matrix A of order `r1 × c1` and Matrix B of order `r2 × c2`, verify compatibility (`c1 == r2`), and compute the product matrix `C = A × B` of order `r1 × c2`.',
    logic:
      'Matrix multiplication requires columns of A to equal rows of B (`c1 == r2`). Each cell `C[i][j]` is the dot product of row `i` of A and column `j` of B: initialize `C[i][j] = 0`, then accumulate `C[i][j] += A[i][k] * B[k][j]` for `k = 0..c1 - 1`.',
    algorithm: [
      'Start.',
      'Read dimensions (r1, c1) for Matrix A and (r2, c2) for Matrix B.',
      'If dimensions are invalid (<= 0 or > 10) or c1 != r2, display "Multiplication not possible" and stop.',
      'Read elements of Matrix A (r1 × c1) and Matrix B (r2 × c2).',
      'For i = 0 to r1 - 1: for j = 0 to c2 - 1: set C[i][j] = 0; for k = 0 to c1 - 1: C[i][j] += A[i][k] * B[k][j].',
      'Display Product Matrix C (r1 × c2) and Stop.',
    ],
    flowchart: {
      kind: 'nested-loop',
      title: 'Matrix Multiplication (C = A × B)',
      input: 'Read r1, c1, r2, c2 (c1==r2) & A, B',
      outerCondition: 'i < r1 and j < c2?',
      innerCondition: 'k < c1?',
      innerBody: 'C[i][j] += A[i][k] * B[k][j]; k++',
      output: 'Display Matrix C (r1 x c2)',
    },
    code: `#include <stdio.h>

#define MAX 10

int main(void) {
    int r1, c1, r2, c2;
    int A[MAX][MAX], B[MAX][MAX], C[MAX][MAX];

    printf("Enter rows and cols of Matrix A (1-%d): ", MAX);
    if (scanf("%d %d", &r1, &c1) != 2) return 1;
    printf("Enter rows and cols of Matrix B (1-%d): ", MAX);
    if (scanf("%d %d", &r2, &c2) != 2) return 1;

    if (r1 <= 0 || c1 <= 0 || r2 <= 0 || c2 <= 0 ||
        r1 > MAX || c1 > MAX || r2 > MAX || c2 > MAX || c1 != r2) {
        printf("Multiplication not possible: ensure valid sizes and c1 == r2.\\n");
        return 0;
    }

    printf("Enter Matrix A (%dx%d):\\n", r1, c1);
    for (int i = 0; i < r1; i++)
        for (int j = 0; j < c1; j++)
            scanf("%d", &A[i][j]);

    printf("Enter Matrix B (%dx%d):\\n", r2, c2);
    for (int i = 0; i < r2; i++)
        for (int j = 0; j < c2; j++)
            scanf("%d", &B[i][j]);

    printf("Product Matrix (A x B):\\n");
    for (int i = 0; i < r1; i++) {
        for (int j = 0; j < c2; j++) {
            C[i][j] = 0;
            for (int k = 0; k < c1; k++) {
                C[i][j] += A[i][k] * B[k][j];
            }
            printf("%d%s", C[i][j], (j < c2 - 1) ? " " : "\\n");
        }
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Rectangular 2×3 × 3×2', input: '2 3\n3 2\n1 2 3 4 5 6\n7 8 9 10 11 12', output: 'Product Matrix (A x B):\n58 64\n139 154' },
      { label: 'Incompatible Order', input: '2 3\n2 3', output: 'Multiplication not possible: ensure valid sizes and c1 == r2.' },
    ],
    edgeCases: [
      'Incompatible dimensions (`c1 != r2`): rejected cleanly before reading entries.',
      'Initializing `C[i][j] = 0` before the `k` loop prevents garbage-value accumulation.',
      'Works for rectangular matrices (e.g. 2×3 times 3×2 produces 2×2).',
    ],
  },
  {
    id: 'c-20-matrix-transpose',
    number: 20,
    category: 'matrix',
    title: 'Transpose of a Matrix',
    unitRef: 'Unit IV · 2D Arrays / Matrices',
    problemStatement: 'Read a matrix A of order `rows × cols` and compute its transpose `T` of order `cols × rows` by interchanging rows and columns (`T[j][i] = A[i][j]`).',
    logic:
      'For every cell `(i, j)` in the original `rows × cols` matrix, assign `T[j][i] = A[i][j]`. Printing `T` uses outer loop `0..cols - 1` and inner loop `0..rows - 1` so rectangular matrices transpose cleanly without losing elements.',
    algorithm: [
      'Start.',
      'Read dimensions rows and cols (1 <= rows, cols <= 10). If invalid, display error and stop.',
      'Read elements of Matrix A (rows × cols).',
      'For i = 0 to rows - 1: for j = 0 to cols - 1: set T[j][i] = A[i][j].',
      'Display Matrix T (cols × rows) and Stop.',
    ],
    flowchart: {
      kind: 'nested-loop',
      title: 'Transpose of a Matrix (T[j][i] = A[i][j])',
      input: 'Read rows, cols & Matrix A',
      outerCondition: 'Row i < rows?',
      innerCondition: 'Col j < cols?',
      innerBody: 'T[j][i] = A[i][j]; j++',
      output: 'Display Matrix T (cols x rows)',
    },
    code: `#include <stdio.h>

#define MAX 10

int main(void) {
    int rows, cols;
    int A[MAX][MAX], T[MAX][MAX];

    printf("Enter rows and cols of Matrix (1-%d): ", MAX);
    if (scanf("%d %d", &rows, &cols) != 2 ||
        rows <= 0 || cols <= 0 || rows > MAX || cols > MAX) {
        printf("Invalid matrix dimensions.\\n");
        return 0;
    }

    printf("Enter Matrix (%dx%d):\\n", rows, cols);
    for (int i = 0; i < rows; i++) {
        for (int j = 0; j < cols; j++) {
            scanf("%d", &A[i][j]);
            T[j][i] = A[i][j];
        }
    }

    printf("Transpose Matrix (%dx%d):\\n", cols, rows);
    for (int i = 0; i < cols; i++) {
        for (int j = 0; j < rows; j++) {
            printf("%d%s", T[i][j], (j < rows - 1) ? " " : "\\n");
        }
    }
    return 0;
}`,
    sampleIO: [
      { label: 'Rectangular 2×3 Matrix', input: '2 3\n1 2 3\n4 5 6', output: 'Transpose Matrix (3x2):\n1 4\n2 5\n3 6' },
      { label: '1×1 Matrix', input: '1 1\n42', output: 'Transpose Matrix (1x1):\n42' },
    ],
    edgeCases: [
      'Rectangular matrices (rows != cols): storing in a separate `T[MAX][MAX]` array avoids overwriting elements.',
      'Row vector (1 × n) transposes cleanly into a column vector (n × 1).',
      'Invalid dimensions (`<= 0` or `> MAX`): rejected before array indexing.',
    ],
  },
];
