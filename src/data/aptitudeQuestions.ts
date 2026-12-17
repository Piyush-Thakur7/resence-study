import type { MockQuestion } from './sem1Mocks';

export const APTITUDE_QUESTIONS: MockQuestion[] = [
  // =========================================================================
  // 1. Quantitative Aptitude (15 questions: apt-q1 to apt-q15)
  // =========================================================================
  {
    id: 'apt-q1',
    unit: 'Quantitative Aptitude',
    question:
      'A laptop’s price is first increased by 25% and then decreased by 20%. What is the net percentage change in its price?',
    options: ['+5%', '0% (No change)', '-5%', '+2.5%'],
    correctIndex: 1,
    explanation:
      'Let the original price be 100. After a 25% increase it becomes 125; after a 20% decrease it becomes 125 × 0.80 = 100. Hence, the net change is 0%.',
  },
  {
    id: 'apt-q2',
    unit: 'Quantitative Aptitude',
    question:
      'A shopkeeper buys an article for ₹1,200 and sells it for ₹1,020. What is the loss percentage?',
    options: ['15%', '12%', '18%', '20%'],
    correctIndex: 0,
    explanation:
      'Loss = ₹1,200 − ₹1,020 = ₹180. Loss % = (180 / 1,200) × 100 = 15%.',
  },
  {
    id: 'apt-q3',
    unit: 'Quantitative Aptitude',
    question:
      'A trader marks a router 40% above its cost price and gives a 15% discount on the marked price. What is the net profit percentage?',
    options: ['15%', '17%', '21%', '19%'],
    correctIndex: 3,
    explanation:
      'Let Cost Price = 100. Marked Price = 140. Selling Price = 140 × (1 − 0.15) = 140 − 21 = 119. Net profit = 119 − 100 = 19%.',
  },
  {
    id: 'apt-q4',
    unit: 'Quantitative Aptitude',
    question:
      'If A : B = 3 : 4 and B : C = 6 : 5, what is A : B : C in simplest whole-number form?',
    options: ['3 : 4 : 5', '9 : 12 : 10', '6 : 8 : 10', '9 : 10 : 12'],
    correctIndex: 1,
    explanation:
      'LCM of B’s parts (4 and 6) is 12. Scaling A : B by 3 gives 9 : 12, and scaling B : C by 2 gives 12 : 10. Thus A : B : C = 9 : 12 : 10.',
  },
  {
    id: 'apt-q5',
    unit: 'Quantitative Aptitude',
    question:
      'Ankit can complete a coding module in 10 days and Bhavna can complete it in 15 days. Working together, in how many days will they finish the module?',
    options: ['6 days', '5 days', '7.5 days', '8 days'],
    correctIndex: 0,
    explanation:
      'Combined one-day work = 1/10 + 1/15 = (3 + 2)/30 = 5/30 = 1/6. Therefore, together they finish in 6 days.',
  },
  {
    id: 'apt-q6',
    unit: 'Quantitative Aptitude',
    question:
      'Pipe A fills a tank in 12 hours, while Pipe B empties the full tank in 20 hours. If both pipes are opened together in an empty tank, how many hours will it take to fill?',
    options: ['24 hours', '28 hours', '30 hours', '32 hours'],
    correctIndex: 2,
    explanation:
      'Net filling rate = 1/12 − 1/20 = (5 − 3)/60 = 2/60 = 1/30 of the tank per hour. Hence, the tank fills in 30 hours.',
  },
  {
    id: 'apt-q7',
    unit: 'Quantitative Aptitude',
    question:
      'A car covers the first 120 km at 40 km/h and the next 120 km at 60 km/h. What is its average speed for the entire journey?',
    options: ['48 km/h', '50 km/h', '52 km/h', '45 km/h'],
    correctIndex: 0,
    explanation:
      'Total distance = 240 km. Time taken = 120/40 + 120/60 = 3 + 2 = 5 hours. Average speed = 240 / 5 = 48 km/h.',
  },
  {
    id: 'apt-q8',
    unit: 'Quantitative Aptitude',
    question:
      'A 220-metre-long train crosses a 180-metre-long platform in 20 seconds. What is the speed of the train in km/h?',
    options: ['64 km/h', '68 km/h', '72 km/h', '80 km/h'],
    correctIndex: 2,
    explanation:
      'Total distance covered = 220 + 180 = 400 m. Speed = 400 / 20 = 20 m/s. Converting to km/h: 20 × (18 / 5) = 72 km/h.',
  },
  {
    id: 'apt-q9',
    unit: 'Quantitative Aptitude',
    question:
      'A boat’s speed in still water is 14 km/h and the speed of the stream is 2 km/h. How long will it take to travel 48 km upstream?',
    options: ['3 hours', '3.5 hours', '5 hours', '4 hours'],
    correctIndex: 3,
    explanation:
      'Upstream speed = 14 − 2 = 12 km/h. Time = Distance / Speed = 48 / 12 = 4 hours.',
  },
  {
    id: 'apt-q10',
    unit: 'Quantitative Aptitude',
    question:
      'The average of 6 test scores is 75. When one score is excluded, the average of the remaining 5 scores becomes 72. What was the excluded score?',
    options: ['85', '88', '90', '93'],
    correctIndex: 2,
    explanation:
      'Sum of 6 scores = 6 × 75 = 450. Sum of remaining 5 scores = 5 × 72 = 360. Excluded score = 450 − 360 = 90.',
  },
  {
    id: 'apt-q11',
    unit: 'Quantitative Aptitude',
    question:
      'What principal will earn ₹1,800 as simple interest in 3 years at 12% per annum?',
    options: ['₹4,500', '₹5,000', '₹5,400', '₹6,000'],
    correctIndex: 1,
    explanation:
      'Using SI = (P × R × T) / 100: 1,800 = (P × 12 × 3) / 100 ⇒ P = 180,000 / 36 = ₹5,000.',
  },
  {
    id: 'apt-q12',
    unit: 'Quantitative Aptitude',
    question:
      'What is the compound interest on ₹12,000 at 10% per annum for 2 years, compounded annually?',
    options: ['₹2,400', '₹2,480', '₹2,640', '₹2,520'],
    correctIndex: 3,
    explanation:
      'Amount = 12,000 × (1.1)² = 12,000 × 1.21 = ₹14,520. Compound Interest = 14,520 − 12,000 = ₹2,520.',
  },
  {
    id: 'apt-q13',
    unit: 'Quantitative Aptitude',
    question:
      'In how many ways can a 3-member project committee be chosen from 7 students?',
    options: ['21', '35', '42', '210'],
    correctIndex: 1,
    explanation:
      'Number of combinations = C(7, 3) = (7 × 6 × 5) / (3 × 2 × 1) = 35.',
  },
  {
    id: 'apt-q14',
    unit: 'Quantitative Aptitude',
    question:
      'Two fair six-sided dice are rolled simultaneously. What is the probability that the sum of the numbers on the top faces is 9?',
    options: ['1/9', '1/6', '1/8', '1/12'],
    correctIndex: 0,
    explanation:
      'Total outcomes = 6 × 6 = 36. Pairs summing to 9 are (3,6), (4,5), (5,4), and (6,3) — 4 outcomes. Probability = 4/36 = 1/9.',
  },
  {
    id: 'apt-q15',
    unit: 'Quantitative Aptitude',
    question:
      'The HCF and LCM of two numbers are 12 and 180 respectively. If one of the numbers is 36, what is the other number?',
    options: ['48', '54', '60', '72'],
    correctIndex: 2,
    explanation:
      'Product of two numbers = HCF × LCM ⇒ 36 × x = 12 × 180 = 2,160 ⇒ x = 2,160 / 36 = 60.',
  },

  // =========================================================================
  // 2. Logical Reasoning (12 questions: apt-q16 to apt-q27)
  // =========================================================================
  {
    id: 'apt-q16',
    unit: 'Logical Reasoning',
    question: 'Find the missing number in the series: 4, 9, 19, 39, 79, ?',
    options: ['149', '157', '159', '161'],
    correctIndex: 2,
    explanation:
      'Each term follows (previous × 2) + 1: 4×2+1 = 9, 9×2+1 = 19, 19×2+1 = 39, 39×2+1 = 79, and 79×2+1 = 159.',
  },
  {
    id: 'apt-q17',
    unit: 'Logical Reasoning',
    question: 'Find the next term in the series: 2, 6, 12, 20, 30, 42, ?',
    options: ['52', '54', '56', '58'],
    correctIndex: 2,
    explanation:
      'The terms follow n(n + 1): 1×2=2, 2×3=6, 3×4=12, 4×5=20, 5×6=30, 6×7=42, and 7×8 = 56.',
  },
  {
    id: 'apt-q18',
    unit: 'Logical Reasoning',
    question: 'Find the next term in the letter series: BDF, HJL, NPR, ?',
    options: ['SUV', 'TVX', 'UWY', 'TWZ'],
    correctIndex: 1,
    explanation:
      'Letters advance by +2 consecutively across triplets: B(2)D(4)F(6), H(8)J(10)L(12), N(14)P(16)R(18), followed by T(20)V(22)X(24) = TVX.',
  },
  {
    id: 'apt-q19',
    unit: 'Logical Reasoning',
    question:
      'In a certain code, MOUSE is written as PRXVH. How is LOGIC written in that code?',
    options: ['ORJLF', 'ORJKE', 'NQJLF', 'ORKLF'],
    correctIndex: 0,
    explanation:
      'Each letter shifts forward by +3 positions (M→P, O→R, U→X, S→V, E→H). Shifting L, O, G, I, C by +3 gives O, R, J, L, F (ORJLF).',
  },
  {
    id: 'apt-q20',
    unit: 'Logical Reasoning',
    question:
      'If A = 1, B = 2, ..., Z = 26, and DATA = 26, what is the value of BYTE?',
    options: ['48', '50', '52', '54'],
    correctIndex: 2,
    explanation:
      'DATA = D(4) + A(1) + T(20) + A(1) = 26. Similarly, BYTE = B(2) + Y(25) + T(20) + E(5) = 52.',
  },
  {
    id: 'apt-q21',
    unit: 'Logical Reasoning',
    question:
      'Pointing to a photograph of a boy, Meera says, "He is the only son of my mother’s only brother." How is the boy related to Meera?',
    options: ['Brother', 'Nephew', 'Cousin', 'Uncle'],
    correctIndex: 2,
    explanation:
      'Meera’s mother’s only brother is Meera’s maternal uncle, and his only son is Meera’s cousin.',
  },
  {
    id: 'apt-q22',
    unit: 'Logical Reasoning',
    question:
      'Statements: (1) All servers are machines. (2) No machine is fragile. Conclusions: I. No server is fragile. II. All machines are servers.',
    options: [
      'Only Conclusion I follows',
      'Only Conclusion II follows',
      'Both I and II follow',
      'Neither I nor II follows',
    ],
    correctIndex: 0,
    explanation:
      'Since all servers belong to machines and no machine is fragile, no server can be fragile (Conclusion I follows). However, machines need not all be servers (Conclusion II does not follow).',
  },
  {
    id: 'apt-q23',
    unit: 'Logical Reasoning',
    question:
      'Statements: (1) Some algorithms are recursive. (2) All recursive functions use a base case. Which conclusion definitely follows?',
    options: [
      'All algorithms use a base case',
      'Some algorithms use a base case',
      'All functions using a base case are recursive',
      'No algorithm is recursive',
    ],
    correctIndex: 1,
    explanation:
      'The algorithms that are recursive must all use a base case, so some algorithms definitely use a base case.',
  },
  {
    id: 'apt-q24',
    unit: 'Logical Reasoning',
    question:
      'Kiran walks 8 km South, turns left and walks 6 km, then turns left again and walks 16 km. How far is Kiran from the starting point?',
    options: ['8 km', '10 km', '12 km', '14 km'],
    correctIndex: 1,
    explanation:
      'Starting at (0,0), 8 km South reaches (0,−8); turning left (East) for 6 km reaches (6,−8); turning left (North) for 16 km reaches (6,8). Distance = √(6² + 8²) = √100 = 10 km.',
  },
  {
    id: 'apt-q25',
    unit: 'Logical Reasoning',
    question:
      'Five friends P, Q, R, S, and T sit in a row facing North. R sits exactly in the middle. P sits to the immediate left of R, and T sits at the extreme right end. Q does not sit at an extreme end. Who sits at the extreme left end?',
    options: ['P', 'Q', 'S', 'T'],
    correctIndex: 2,
    explanation:
      'Positions 1 to 5: R is at 3, P is at 2, and T is at 5. Since Q cannot sit at an extreme end (1 or 5), Q takes position 4, leaving S at position 1 (extreme left).',
  },
  {
    id: 'apt-q26',
    unit: 'Logical Reasoning',
    question:
      'Which of the following numbers is the odd one out: 27, 64, 125, 144, 216?',
    options: ['27', '64', '216', '144'],
    correctIndex: 3,
    explanation:
      '27 (3³), 64 (4³), 125 (5³), and 216 (6³) are all perfect cubes, whereas 144 (12²) is not a perfect cube.',
  },
  {
    id: 'apt-q27',
    unit: 'Logical Reasoning',
    question: 'Thermometer : Temperature :: Barometer : ?',
    options: [
      'Atmospheric Pressure',
      'Humidity',
      'Wind Speed',
      'Altitude',
    ],
    correctIndex: 0,
    explanation:
      'A thermometer is an instrument used to measure temperature; similarly, a barometer is used to measure atmospheric pressure.',
  },

  // =========================================================================
  // 3. Data & CS Logic (10 questions: apt-q28 to apt-q37)
  // =========================================================================
  {
    id: 'apt-q28',
    unit: 'Data & CS Logic',
    question: 'What is the decimal equivalent of the binary number 101101₂?',
    options: ['43', '45', '47', '53'],
    correctIndex: 1,
    explanation:
      '101101₂ = 1×2⁵ + 0×2⁴ + 1×2³ + 1×2² + 0×2¹ + 1×2⁰ = 32 + 0 + 8 + 4 + 0 + 1 = 45.',
  },
  {
    id: 'apt-q29',
    unit: 'Data & CS Logic',
    question:
      'What is the hexadecimal representation of the decimal number 219?',
    options: ['BD', 'D9', 'DB', 'EB'],
    correctIndex: 2,
    explanation:
      '219 ÷ 16 = 13 with remainder 11. In hexadecimal, 13 is D and 11 is B, giving DB.',
  },
  {
    id: 'apt-q30',
    unit: 'Data & CS Logic',
    question:
      'What is the 8-bit two’s complement representation of the decimal integer −25?',
    options: ['11100110', '11100111', '11101001', '10011001'],
    correctIndex: 1,
    explanation:
      '+25 in 8-bit binary is 00011001. Inverting all bits gives 11100110, and adding 1 yields 11100111.',
  },
  {
    id: 'apt-q31',
    unit: 'Data & CS Logic',
    question:
      'Which single two-input logic gate outputs 0 when both inputs are 1, and outputs 1 for all other input combinations?',
    options: ['NOR', 'XOR', 'NAND', 'XNOR'],
    correctIndex: 2,
    explanation:
      'The NAND gate (NOT-AND) outputs 0 only when both inputs are 1, and outputs 1 for (0,0), (0,1), and (1,0).',
  },
  {
    id: 'apt-q32',
    unit: 'Data & CS Logic',
    question:
      "Using Boolean algebra laws, what does the expression A + A'B simplify to?",
    options: ['A · B', 'A + B', 'B', "A' + B"],
    correctIndex: 1,
    explanation:
      "By the distributive law: A + A'B = (A + A')(A + B) = 1 · (A + B) = A + B.",
  },
  {
    id: 'apt-q33',
    unit: 'Data & CS Logic',
    question:
      'In a class of 60 students, 35 study Python, 28 study C, and 10 study both languages. How many students study neither Python nor C?',
    options: ['7', '5', '10', '13'],
    correctIndex: 0,
    explanation:
      'Students studying at least one language = 35 + 28 − 10 = 53. Students studying neither = 60 − 53 = 7.',
  },
  {
    id: 'apt-q34',
    unit: 'Data & CS Logic',
    question:
      'What is the worst-case time complexity of binary search on a sorted array of n elements?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctIndex: 1,
    explanation:
      'Binary search halves the remaining search interval on every comparison, taking at most ⌊log₂ n⌋ + 1 steps, i.e., O(log n).',
  },
  {
    id: 'apt-q35',
    unit: 'Data & CS Logic',
    question:
      'What is the smaller angle between the hour hand and the minute hand of an analog clock at 3:40?',
    options: ['120°', '125°', '130°', '140°'],
    correctIndex: 2,
    explanation:
      'At 3:40, the minute hand is at 40 × 6° = 240°, and the hour hand is at (3 × 30°) + (40 × 0.5°) = 110°. The angle between them is |240° − 110°| = 130°.',
  },
  {
    id: 'apt-q36',
    unit: 'Data & CS Logic',
    question:
      'If 15 August 2024 was a Thursday, what day of the week was 15 August 2025?',
    options: ['Wednesday', 'Saturday', 'Sunday', 'Friday'],
    correctIndex: 3,
    explanation:
      'Between 15 August 2024 and 15 August 2025 there are 365 days (2025 is not a leap year). Since 365 mod 7 = 1, the day advances by 1 from Thursday to Friday.',
  },
  {
    id: 'apt-q37',
    unit: 'Data & CS Logic',
    question:
      'A software team handled 150 tickets in Q1 and 250 tickets in Q2. If 80% of Q1 tickets and 88% of Q2 tickets were resolved within SLA, what percentage of total tickets across Q1 and Q2 were resolved within SLA?',
    options: ['82%', '84%', '85%', '86%'],
    correctIndex: 2,
    explanation:
      'Q1 within SLA = 0.80 × 150 = 120; Q2 within SLA = 0.88 × 250 = 220. Overall = (120 + 220) / (150 + 250) = 340 / 400 = 85%.',
  },

  // =========================================================================
  // 4. Verbal Ability (8 questions: apt-q38 to apt-q45)
  // =========================================================================
  {
    id: 'apt-q38',
    unit: 'Verbal Ability',
    question: 'Choose the grammatically correct sentence:',
    options: [
      'Neither the manager nor the developers was aware of the outage.',
      'Neither the manager nor the developers were aware of the outage.',
      'Neither the manager nor the developers is aware of the outage.',
      'Neither the manager or the developers were aware of the outage.',
    ],
    correctIndex: 1,
    explanation:
      'With "neither ... nor", the verb agrees with the nearer subject ("developers", plural), requiring "were", and "neither" always pairs with "nor".',
  },
  {
    id: 'apt-q39',
    unit: 'Verbal Ability',
    question:
      'Identify the sentence with correct article and preposition usage:',
    options: [
      'She is an university graduate specializing in cybersecurity.',
      'She is a university graduate specializing at cybersecurity.',
      'She is a university graduate specializing in cybersecurity.',
      'She is the university graduate specializing on cybersecurity.',
    ],
    correctIndex: 2,
    explanation:
      '"University" begins with a consonant /j/ sound so it takes "a", and the verb "specialize" takes the preposition "in".',
  },
  {
    id: 'apt-q40',
    unit: 'Verbal Ability',
    question: 'Choose the word closest in meaning (synonym) to PRAGMATIC:',
    options: ['Practical', 'Idealistic', 'Ambiguous', 'Reckless'],
    correctIndex: 0,
    explanation:
      '"Pragmatic" means dealing with things sensibly and realistically in a practical way, making "Practical" the closest synonym.',
  },
  {
    id: 'apt-q41',
    unit: 'Verbal Ability',
    question:
      'Choose the word most nearly opposite in meaning (antonym) to EPHEMERAL:',
    options: ['Fleeting', 'Fragile', 'Permanent', 'Trivial'],
    correctIndex: 2,
    explanation:
      '"Ephemeral" means lasting for a very short time; its direct antonym is "Permanent".',
  },
  {
    id: 'apt-q42',
    unit: 'Verbal Ability',
    question: 'What does the idiom "burn the midnight oil" mean?',
    options: [
      'To waste valuable resources unnecessarily',
      'To work or study late into the night',
      'To reveal a closely guarded secret',
      'To start a heated argument',
    ],
    correctIndex: 1,
    explanation:
      'To "burn the midnight oil" means to stay up late at night working or studying.',
  },
  {
    id: 'apt-q43',
    unit: 'Verbal Ability',
    question:
      'Convert the sentence to passive voice: "The security team patched the critical vulnerability yesterday."',
    options: [
      'The critical vulnerability is patched by the security team yesterday.',
      'The critical vulnerability has been patched by the security team yesterday.',
      'The critical vulnerability was being patched by the security team yesterday.',
      'The critical vulnerability was patched by the security team yesterday.',
    ],
    correctIndex: 3,
    explanation:
      'A simple past active sentence ("patched") converts to simple past passive using "was/were + past participle": "was patched".',
  },
  {
    id: 'apt-q44',
    unit: 'Verbal Ability',
    question:
      'Arrange the four sentences (P, Q, R, S) into a logical paragraph:\nP: Consequently, latency dropped by nearly 40 percent.\nQ: The API initially suffered from repeated database queries on every request.\nR: To solve this, the backend team introduced an in-memory Redis cache.\nS: This bottleneck caused response times to spike during peak traffic.',
    options: [
      'Q - S - R - P',
      'Q - R - S - P',
      'S - Q - R - P',
      'R - Q - S - P',
    ],
    correctIndex: 0,
    explanation:
      'Q introduces the issue, S refers back to "This bottleneck", R presents the fix ("To solve this"), and P gives the result ("Consequently").',
  },
  {
    id: 'apt-q45',
    unit: 'Verbal Ability',
    question:
      'Which option correctly replaces the erroneous phrase in: "Hardly had the presentation began when the projector shut down"?',
    options: [
      'had the presentation begun than',
      'did the presentation began when',
      'had the presentation begun when',
      'has the presentation began when',
    ],
    correctIndex: 2,
    explanation:
      'After "had", the past participle "begun" (not "began") is required, and "Hardly" pairs with "when".',
  },
];
