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
  // =========================================================================
  // 5. Additional Quantitative Aptitude (15 questions: apt-q46 to apt-q60)
  // =========================================================================
  {
    id: 'apt-q46',
    unit: 'Quantitative Aptitude',
    question: 'What simple interest is earned on ₹8,000 at 7.5% per annum for 4 years?',
    options: ['₹2,200', '₹2,400', '₹2,600', '₹1,800'],
    correctIndex: 1,
    explanation: 'SI = (P × R × T) / 100 = (8,000 × 7.5 × 4) / 100 = 80 × 30 = ₹2,400.',
  },
  {
    id: 'apt-q47',
    unit: 'Quantitative Aptitude',
    question: 'A sum at Compound Interest (compounded annually) doubles in 5 years. In how many years will it become 8 times itself?',
    options: ['15 years', '20 years', '12 years', '25 years'],
    correctIndex: 0,
    explanation: '2¹ = 2 in 5 years ⇒ 8 = 2³ takes 3 × 5 = 15 years under exponential compounding.',
  },
  {
    id: 'apt-q48',
    unit: 'Quantitative Aptitude',
    question: 'The average weight of 15 students increases by 1.2 kg when a 42 kg student is replaced by a new student. What is the new student’s weight?',
    options: ['58 kg', '60 kg', '54 kg', '62 kg'],
    correctIndex: 1,
    explanation: 'Total increase = 15 × 1.2 = 18 kg. Hence new student weight = 42 + 18 = 60 kg.',
  },
  {
    id: 'apt-q49',
    unit: 'Quantitative Aptitude',
    question: 'In a 35-litre mixture of milk and water, the ratio is 4 : 1. How many litres of water must be added to make the ratio 2 : 1?',
    options: ['5 litres', '7 litres', '8.5 litres', '10 litres'],
    correctIndex: 1,
    explanation: 'Milk = 28 L, Water = 7 L. For milk : water = 2 : 1, water must be 14 L, so 14 − 7 = 7 litres of water is needed.',
  },
  {
    id: 'apt-q50',
    unit: 'Quantitative Aptitude',
    question: 'A boat rows downstream at 18 km/h and upstream at 10 km/h. Find the speed of the stream.',
    options: ['4 km/h', '5 km/h', '8 km/h', '14 km/h'],
    correctIndex: 0,
    explanation: 'Stream speed = (Downstream − Upstream) / 2 = (18 − 10) / 2 = 4 km/h.',
  },
  {
    id: 'apt-q51',
    unit: 'Quantitative Aptitude',
    question: 'A 240-metre train crosses a standing pole in 12 seconds. What is its speed in km/h?',
    options: ['60 km/h', '64 km/h', '72 km/h', '80 km/h'],
    correctIndex: 2,
    explanation: 'Speed = 240 / 12 = 20 m/s. Converting to km/h: 20 × (18 / 5) = 72 km/h.',
  },
  {
    id: 'apt-q52',
    unit: 'Quantitative Aptitude',
    question: 'If the radius of a sphere is doubled, by what percentage does its surface area increase?',
    options: ['100%', '200%', '300%', '400%'],
    correctIndex: 2,
    explanation: 'Surface area ∝ r². Doubling r scales area to 4× (increase = 3× = +300%).',
  },
  {
    id: 'apt-q53',
    unit: 'Quantitative Aptitude',
    question: 'Find the remainder when 7⁴⁰ is divided by 6.',
    options: ['0', '1', '3', '5'],
    correctIndex: 1,
    explanation: '7 ≡ 1 (mod 6), so 7⁴⁰ ≡ 1⁴⁰ = 1 (mod 6).',
  },
  {
    id: 'apt-q54',
    unit: 'Quantitative Aptitude',
    question: 'Two numbers are in the ratio 3 : 5 and their HCF is 12. What is their LCM?',
    options: ['120', '150', '180', '240'],
    correctIndex: 2,
    explanation: 'Numbers are 3×12 = 36 and 5×12 = 60. LCM = 12 × 3 × 5 = 180.',
  },
  {
    id: 'apt-q55',
    unit: 'Quantitative Aptitude',
    question: 'Present ages of Meera and Kiara are in the ratio 5 : 4. After 6 years, the ratio becomes 6 : 5. What is Meera’s present age?',
    options: ['24 years', '30 years', '36 years', '28 years'],
    correctIndex: 1,
    explanation: '1 ratio unit increases across 6 years ⇒ present ages are 5×6 = 30 and 4×6 = 24.',
  },
  {
    id: 'apt-q56',
    unit: 'Quantitative Aptitude',
    question: 'From a group of 6 boys and 4 girls, in how many ways can a 4-member committee be formed with exactly 2 boys and 2 girls?',
    options: ['60', '75', '90', '120'],
    correctIndex: 2,
    explanation: 'Ways = ⁶C₂ × ⁴C₂ = 15 × 6 = 90.',
  },
  {
    id: 'apt-q57',
    unit: 'Quantitative Aptitude',
    question: 'A fair die is rolled twice. What is the probability that the sum of numbers is 9?',
    options: ['1/9', '1/6', '1/12', '5/36'],
    correctIndex: 0,
    explanation: 'Favorable pairs: (3,6), (4,5), (5,4), (6,3) = 4 out of 36 outcomes ⇒ 4/36 = 1/9.',
  },
  {
    id: 'apt-q58',
    unit: 'Quantitative Aptitude',
    question: 'If log₁₀(x) + log₁₀(5) = 2, what is the value of x?',
    options: ['10', '15', '20', '25'],
    correctIndex: 2,
    explanation: 'log₁₀(5x) = 2 ⇒ 5x = 10² = 100 ⇒ x = 20.',
  },
  {
    id: 'apt-q59',
    unit: 'Quantitative Aptitude',
    question: 'A and B invest ₹45,000 and ₹60,000 in a startup for 12 months. Out of a ₹35,000 profit, what is A’s share?',
    options: ['₹15,000', '₹17,500', '₹20,000', '₹14,000'],
    correctIndex: 0,
    explanation: 'Capital ratio = 45 : 60 = 3 : 4. A’s share = (3 / 7) × ₹35,000 = ₹15,000.',
  },
  {
    id: 'apt-q60',
    unit: 'Quantitative Aptitude',
    question: 'What is the difference between Compound Interest and Simple Interest on ₹10,000 at 10% p.a. for 2 years?',
    options: ['₹50', '₹100', '₹110', '₹200'],
    correctIndex: 1,
    explanation: '2-year CI − SI = P(R/100)² = 10,000 × (0.10)² = ₹100.',
  },

  // =========================================================================
  // 6. Additional Logical Reasoning (18 questions: apt-q61 to apt-q78)
  // =========================================================================
  {
    id: 'apt-q61',
    unit: 'Logical Reasoning',
    question: 'Find the missing term in the series: 5, 11, 23, 47, 95, ?',
    options: ['189', '190', '191', '193'],
    correctIndex: 2,
    explanation: 'Pattern: next = 2 × prev + 1. Thus 2 × 95 + 1 = 191.',
  },
  {
    id: 'apt-q62',
    unit: 'Logical Reasoning',
    question: 'Find the wrong number in the series: 4, 9, 19, 39, 78, 159.',
    options: ['19', '39', '78', '159'],
    correctIndex: 2,
    explanation: 'Pattern is ×2 + 1: 4→9→19→39→79→159. Thus 78 is wrong (should be 79).',
  },
  {
    id: 'apt-q63',
    unit: 'Logical Reasoning',
    question: 'If MEMORY is coded as NFNPSZ, how is SCREEN coded in the same rule?',
    options: ['TDSFFO', 'TDSGGO', 'TDSDDO', 'UDSFFO'],
    correctIndex: 0,
    explanation: 'Each letter shifts +1 forward: S→T, C→D, R→S, E→F, E→F, N→O.',
  },
  {
    id: 'apt-q64',
    unit: 'Logical Reasoning',
    question: 'Pointing to a photograph, Rohan said, "He is the only son of my father’s father." How is the man related to Rohan (if Rohan is male)?',
    options: ['Uncle', 'Father', 'Brother', 'Grandfather'],
    correctIndex: 1,
    explanation: 'Father’s father is Rohan’s grandfather; his only son is Rohan’s own father.',
  },
  {
    id: 'apt-q65',
    unit: 'Logical Reasoning',
    question: 'Neha walks 12 m North, turns Right and walks 5 m, then turns Right again and walks 12 m. How far and in which direction is she from the start?',
    options: ['5 m East', '5 m West', '12 m North', '17 m East'],
    correctIndex: 0,
    explanation: 'North 12 m and South 12 m cancel vertically; she ends 5 m East of her starting point.',
  },
  {
    id: 'apt-q66',
    unit: 'Logical Reasoning',
    question: 'Statements: All routers are switches. No switch is a cable. Conclusion I: No router is a cable. Conclusion II: Some cables are routers.',
    options: ['Only I follows', 'Only II follows', 'Both I and II follow', 'Neither follows'],
    correctIndex: 0,
    explanation: 'Since Router ⊂ Switch and Switch ∩ Cable = ∅, no router can be a cable. Only I follows.',
  },
  {
    id: 'apt-q67',
    unit: 'Logical Reasoning',
    question: 'Five friends P, Q, R, S, T sit facing North in a row. Q sits immediately left of R; P sits at the far left end; T sits immediately right of R; S sits at the far right end. Who sits in the middle?',
    options: ['Q', 'R', 'T', 'S'],
    correctIndex: 1,
    explanation: 'Exact order left to right: P, Q, R, T, S. R occupies the 3rd (middle) seat.',
  },
  {
    id: 'apt-q68',
    unit: 'Logical Reasoning',
    question: 'What angle does the hour hand and minute hand of a clock form at 3:30?',
    options: ['90°', '75°', '60°', '82.5°'],
    correctIndex: 1,
    explanation: 'Angle = |30H − 5.5M| = |30(3) − 5.5(30)| = |90 − 165| = 75°.',
  },
  {
    id: 'apt-q69',
    unit: 'Logical Reasoning',
    question: 'If 1 January 2024 was a Monday, what day of the week was 1 January 2025?',
    options: ['Tuesday', 'Wednesday', 'Thursday', 'Sunday'],
    correctIndex: 1,
    explanation: '2024 is a leap year (366 days = 52 weeks + 2 odd days). Monday + 2 = Wednesday.',
  },
  {
    id: 'apt-q70',
    unit: 'Logical Reasoning',
    question: 'In a class row of students, Aman ranks 14th from the top and 21st from the bottom. How many students are in the row?',
    options: ['33', '34', '35', '36'],
    correctIndex: 1,
    explanation: 'Total = Top + Bottom − 1 = 14 + 21 − 1 = 34.',
  },
  {
    id: 'apt-q71',
    unit: 'Logical Reasoning',
    question: 'Pick the odd one out: Python, Java, C++, PostgreSQL, Ruby.',
    options: ['Java', 'C++', 'PostgreSQL', 'Ruby'],
    correctIndex: 2,
    explanation: 'PostgreSQL is an RDBMS software system, whereas the other four are general-purpose programming languages.',
  },
  {
    id: 'apt-q72',
    unit: 'Logical Reasoning',
    question: 'Analogy: COMPILER : MACHINE CODE :: INTERPRETER : ?',
    options: ['Source File', 'Line-by-Line Execution', 'Assembler', 'Flowchart'],
    correctIndex: 1,
    explanation: 'A compiler translates whole source into machine code beforehand, whereas an interpreter executes instructions line-by-line.',
  },
  {
    id: 'apt-q73',
    unit: 'Logical Reasoning',
    question: 'A 4×4×4 painted cube is cut into 64 unit 1×1×1 cubes. How many unit cubes have NO face painted at all?',
    options: ['4', '8', '16', '24'],
    correctIndex: 1,
    explanation: 'Unpainted interior cubes = (n − 2)³ = (4 − 2)³ = 2³ = 8.',
  },
  {
    id: 'apt-q74',
    unit: 'Logical Reasoning',
    question: 'Find the missing letter cluster: AZ, BY, CX, DW, ?',
    options: ['EV', 'EU', 'FV', 'EW'],
    correctIndex: 0,
    explanation: 'First letter advances A→B→C→D→E while second mirrors backwards Z→Y→X→W→V.',
  },
  {
    id: 'apt-q75',
    unit: 'Logical Reasoning',
    question: 'In a certain logic: A + B means A is brother of B; A × B means A is mother of B. What does P + Q × R mean?',
    options: ['P is father of R', 'P is maternal uncle of R', 'P is grandfather of R', 'P is cousin of R'],
    correctIndex: 1,
    explanation: 'P is brother of Q, and Q is mother of R ⇒ P is R’s maternal uncle (mama).',
  },
  {
    id: 'apt-q76',
    unit: 'Logical Reasoning',
    question: 'What minimum number of straight cuts divides a cube into 60 identical smaller cuboids?',
    options: ['7', '9', '10', '12'],
    correctIndex: 1,
    explanation: 'Factor 60 cleanly closest together: 3 × 4 × 5 ⇒ cuts needed = (3−1) + (4−1) + (5−1) = 2 + 3 + 4 = 9 cuts.',
  },
  {
    id: 'apt-q77',
    unit: 'Logical Reasoning',
    question: 'Look at the series: 2, 6, 12, 20, 30, 42, ?',
    options: ['54', '56', '58', '60'],
    correctIndex: 1,
    explanation: 'Differences are +4, +6, +8, +10, +12 ⇒ next is 42 + 14 = 56 (or 7 × 8).',
  },
  {
    id: 'apt-q78',
    unit: 'Logical Reasoning',
    question: 'Four switches control four different rooms. If three rooms are ON or OFF such that no adjacent two of rooms 1–4 are both OFF simultaneously, how many valid switch states exist?',
    options: ['6', '8', '9', '10'],
    correctIndex: 1,
    explanation: 'Let a_n = valid strings of length n ending in ON/OFF avoiding 00 (Fibonacci shifted): a₁=2, a₂=3, a₃=5, a₄=8 states.',
  },

  // =========================================================================
  // 7. Additional Data & CS Logic (20 questions: apt-q79 to apt-q98)
  // =========================================================================
  {
    id: 'apt-q79',
    unit: 'Data & CS Logic',
    question: 'What is the time complexity of Binary Search on a sorted array of n elements?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'],
    correctIndex: 1,
    explanation: 'Binary Search halves the remaining search interval at each comparison ⇒ O(log₂ n).',
  },
  {
    id: 'apt-q80',
    unit: 'Data & CS Logic',
    question: 'Which data structure follows LIFO (Last-In First-Out) order and powers function-call recursion?',
    options: ['Queue', 'Min-Heap', 'Stack', 'Hash Table'],
    correctIndex: 2,
    explanation: 'The runtime call stack pushes each active frame on call and pops the most recent frame on return (LIFO).',
  },
  {
    id: 'apt-q81',
    unit: 'Data & CS Logic',
    question: 'In SQL, which clause filters groups produced AFTER GROUP BY aggregation?',
    options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'],
    correctIndex: 1,
    explanation: 'WHERE filters individual rows before grouping; HAVING filters aggregated groups.',
  },
  {
    id: 'apt-q82',
    unit: 'Data & CS Logic',
    question: 'Convert the binary number 101101₂ to decimal.',
    options: ['43', '45', '47', '53'],
    correctIndex: 1,
    explanation: '32 + 0 + 8 + 4 + 0 + 1 = 45.',
  },
  {
    id: 'apt-q83',
    unit: 'Data & CS Logic',
    question: 'Compute the postfix value of: 6 3 2 + * 5 −.',
    options: ['19', '25', '27', '30'],
    correctIndex: 1,
    explanation: '3+2=5; 6×5=30; 30−5 = 25.',
  },
  {
    id: 'apt-q84',
    unit: 'Data & CS Logic',
    question: 'How many edges does a complete undirected graph K₆ with 6 vertices have?',
    options: ['12', '15', '18', '30'],
    correctIndex: 1,
    explanation: 'Edges = n(n − 1) / 2 = 6 × 5 / 2 = 15.',
  },
  {
    id: 'apt-q85',
    unit: 'Data & CS Logic',
    question: 'Which normalization form specifically removes Transitive Dependency between non-key attributes?',
    options: ['1NF', '2NF', '3NF', '4NF'],
    correctIndex: 2,
    explanation: 'Third Normal Form (3NF) eliminates non-prime transitive dependencies (Key → B → C).',
  },
  {
    id: 'apt-q86',
    unit: 'Data & CS Logic',
    question: 'In TCP/IP, which layer handles end-to-end reliable ordered delivery and port numbers?',
    options: ['Data Link Layer', 'Network Layer', 'Transport Layer', 'Application Layer'],
    correctIndex: 2,
    explanation: 'The Transport Layer (TCP/UDP) manages port multiplexing, reliability, and flow/congestion control.',
  },
  {
    id: 'apt-q87',
    unit: 'Data & CS Logic',
    question: 'If a circular queue of capacity 6 has Front = 4 and Rear = 1 (0-indexed), how many elements are currently stored?',
    options: ['3', '4', '5', '2'],
    correctIndex: 1,
    explanation: 'Count = (Rear − Front + N) % N + 1 = (1 − 4 + 6) % 6 + 1 = 3 + 1 = 4 (indices 4, 5, 0, 1).',
  },
  {
    id: 'apt-q88',
    unit: 'Data & CS Logic',
    question: 'Which scheduling algorithm can cause Starvation of long CPU bursts when continuous short processes arrive?',
    options: ['Round Robin', 'FCFS', 'Shortest Remaining Time First (SRTF)', 'FIFO'],
    correctIndex: 2,
    explanation: 'SRTF/SJF always prioritizes shorter jobs, potentially starving long CPU-bound processes indefinitely.',
  },
  {
    id: 'apt-q89',
    unit: 'Data & CS Logic',
    question: 'A dataset has values [10, 12, 14, 16, 18]. What is its Population Variance?',
    options: ['4', '6', '8', '10'],
    correctIndex: 2,
    explanation: 'Mean = 14; squared deviations = (−4)²+(−2)²+0+2²+4² = 40; Variance = 40 / 5 = 8.',
  },
  {
    id: 'apt-q90',
    unit: 'Data & CS Logic',
    question: 'What is the output of bitwise expression (12 & 10) in C/Java?',
    options: ['8', '10', '12', '14'],
    correctIndex: 0,
    explanation: '12 = 1100₂ and 10 = 1010₂. Bitwise AND = 1000₂ = 8.',
  },
  {
    id: 'apt-q91',
    unit: 'Data & CS Logic',
    question: 'Which tree traversal visits Left subtree → Root → Right subtree and prints a BST in sorted ascending order?',
    options: ['Pre-order', 'In-order', 'Post-order', 'Level-order'],
    correctIndex: 1,
    explanation: 'In-order traversal of a Binary Search Tree yields keys strictly in non-decreasing sorted order.',
  },
  {
    id: 'apt-q92',
    unit: 'Data & CS Logic',
    question: 'If an unbiased coin is tossed 3 times, what is the probability of getting at least 2 Heads?',
    options: ['1/4', '3/8', '1/2', '5/8'],
    correctIndex: 2,
    explanation: 'Outcomes with 2 or 3 heads: HHT, HTH, THH, HHH = 4 out of 8 = 1/2.',
  },
  {
    id: 'apt-q93',
    unit: 'Data & CS Logic',
    question: 'Which DBMS ACID property ensures partial incomplete fund transfers roll back instead of leaving half-updated accounts?',
    options: ['Consistency', 'Isolation', 'Atomicity', 'Durability'],
    correctIndex: 2,
    explanation: 'Atomicity enforces all-or-nothing execution across transactions.',
  },
  {
    id: 'apt-q94',
    unit: 'Data & CS Logic',
    question: 'How many IPv4 host addresses are usable in a /28 subnet mask (255.255.255.240)?',
    options: ['12', '14', '16', '30'],
    correctIndex: 1,
    explanation: '4 host bits give 2⁴ = 16 total addresses minus Network and Broadcast = 14 usable hosts.',
  },
  {
    id: 'apt-q95',
    unit: 'Data & CS Logic',
    question: 'Which sorting algorithm guarantees O(n log n) worst-case time complexity without depending on pivot randomness?',
    options: ['Quick Sort', 'Insertion Sort', 'Merge Sort', 'Selection Sort'],
    correctIndex: 2,
    explanation: 'Merge Sort always halves arrays symmetrically, guaranteeing O(n log n) in best, average, and worst cases.',
  },
  {
    id: 'apt-q96',
    unit: 'Data & CS Logic',
    question: 'By De Morgan’s Law in Boolean Algebra, !(A && B) is equivalent to:',
    options: ['!A && !B', '!A || !B', 'A || B', '!A ^ !B'],
    correctIndex: 1,
    explanation: 'Negating an AND converts it into OR of negated operands: !(A && B) ≡ (!A || !B).',
  },
  {
    id: 'apt-q97',
    unit: 'Data & CS Logic',
    question: 'If Table R has 4 rows and Table S has 5 rows, how many rows are returned by R CROSS JOIN S?',
    options: ['9', '20', '4', '5'],
    correctIndex: 1,
    explanation: 'Cartesian product (CROSS JOIN) pairs every row of R with every row of S ⇒ 4 × 5 = 20 rows.',
  },
  {
    id: 'apt-q98',
    unit: 'Data & CS Logic',
    question: 'In a pie chart of ₹3,60,000 quarterly budget, R&D takes 25%. What central angle represents R&D?',
    options: ['45°', '72°', '90°', '120°'],
    correctIndex: 2,
    explanation: '25% of 360° = 0.25 × 360° = 90°.',
  },

  // =========================================================================
  // 8. Additional Verbal Ability (22 questions: apt-q99 to apt-q120)
  // =========================================================================
  {
    id: 'apt-q99',
    unit: 'Verbal Ability',
    question: 'Choose the closest synonym of "PRAGMATIC":',
    options: ['Idealistic', 'Practical', 'Vague', 'Reckless'],
    correctIndex: 1,
    explanation: 'Pragmatic means dealing with things sensibly and realistically in a practical way.',
  },
  {
    id: 'apt-q100',
    unit: 'Verbal Ability',
    question: 'Choose the exact antonym of "EPHEMERAL":',
    options: ['Fleeting', 'Brief', 'Enduring', 'Fragile'],
    correctIndex: 2,
    explanation: 'Ephemeral means lasting a very short time; its opposite is enduring/permanent.',
  },
  {
    id: 'apt-q101',
    unit: 'Verbal Ability',
    question: 'Fill in the blank: "Neither the project lead nor the developers _____ aware of the schema migration."',
    options: ['was', 'were', 'has been', 'is'],
    correctIndex: 1,
    explanation: 'With "neither ... nor", the verb agrees with the nearer noun ("developers", plural) ⇒ "were".',
  },
  {
    id: 'apt-q102',
    unit: 'Verbal Ability',
    question: 'Select the correctly spelt word:',
    options: ['Occurence', 'Occurance', 'Occurrence', 'Ocurrence'],
    correctIndex: 2,
    explanation: 'Correct English spelling is "Occurrence" (double c, double r, -ence).',
  },
  {
    id: 'apt-q103',
    unit: 'Verbal Ability',
    question: 'What does the idiom "to bite the bullet" mean?',
    options: ['To cancel a contract suddenly', 'To face an unavoidable difficult task with courage', 'To exaggerate achievements', 'To start an argument'],
    correctIndex: 1,
    explanation: 'To bite the bullet means enduring an unpleasant or difficult necessity bravely without delaying.',
  },
  {
    id: 'apt-q104',
    unit: 'Verbal Ability',
    question: 'Identify the grammatically correct sentence:',
    options: [
      'She is senior than me in experience.',
      'She is senior to me in experience.',
      'She is more senior than I.',
      'She is senior from me in experience.',
    ],
    correctIndex: 1,
    explanation: 'Latin comparative adjectives ending in -ior (senior, junior, superior, prior) take "to", never "than".',
  },
  {
    id: 'apt-q105',
    unit: 'Verbal Ability',
    question: 'One-word substitution: "A remedy for all diseases or difficulties":',
    options: ['Antidote', 'Panacea', 'Placebo', 'Elixir'],
    correctIndex: 1,
    explanation: 'A panacea is a universal solution or cure-all.',
  },
  {
    id: 'apt-q106',
    unit: 'Verbal Ability',
    question: 'Convert to indirect speech: He said to me, "Are you submitting the assignment today?"',
    options: [
      'He asked me whether I am submitting the assignment today.',
      'He asked me if I was submitting the assignment that day.',
      'He told me that I was submitting the assignment that day.',
      'He asked me whether was I submitting the assignment that day.',
    ],
    correctIndex: 1,
    explanation: 'Yes/No question uses if/whether, statement word order ("I was"), and converts "today" → "that day".',
  },
  {
    id: 'apt-q107',
    unit: 'Verbal Ability',
    question: 'Fill in the blank: "She has been working on this microservice _____ Tuesday."',
    options: ['for', 'from', 'since', 'by'],
    correctIndex: 2,
    explanation: 'Use "since" with a definite starting point in time (Tuesday, 2024) and "for" with durations (3 hours).',
  },
  {
    id: 'apt-q108',
    unit: 'Verbal Ability',
    question: 'Choose the closest synonym of "UBIQUITOUS":',
    options: ['Scarce', 'Omnipresent', 'Hidden', 'Outdated'],
    correctIndex: 1,
    explanation: 'Ubiquitous means present or found everywhere (omnipresent).',
  },
  {
    id: 'apt-q109',
    unit: 'Verbal Ability',
    question: 'Choose the antonym of "MITIGATE":',
    options: ['Alleviate', 'Lessen', 'Aggravate', 'Calm'],
    correctIndex: 2,
    explanation: 'Mitigate means to make less severe; aggravate means to worsen a problem.',
  },
  {
    id: 'apt-q110',
    unit: 'Verbal Ability',
    question: 'Spot the error segment: "One of my friend (A) / who lives in Meerut (B) / got placed at Infosys (C) / No error (D)."',
    options: ['Part (A)', 'Part (B)', 'Part (C)', 'No error'],
    correctIndex: 0,
    explanation: '"One of my friends" requires a plural noun ("friends"), while the relative verb "live" adjusts accordingly.',
  },
  {
    id: 'apt-q111',
    unit: 'Verbal Ability',
    question: 'Choose the best connector: "_____ thorough testing, a subtle race condition slipped into production."',
    options: ['Although', 'Despite', 'Because of', 'Unless'],
    correctIndex: 1,
    explanation: 'Noun phrase "thorough testing" requires preposition "Despite" (whereas "Although" precedes a full clause).',
  },
  {
    id: 'apt-q112',
    unit: 'Verbal Ability',
    question: 'What does "cut corners" mean in software project management?',
    options: [
      'Reduce bundle geometry',
      'Skip quality or thorough steps to save time/money quickly',
      'Increase test coverage',
      'Refactor legacy modules cleanly',
    ],
    correctIndex: 1,
    explanation: 'Cutting corners means taking shortcuts that compromise quality or safety for speed.',
  },
  {
    id: 'apt-q113',
    unit: 'Verbal Ability',
    question: 'One-word substitution: "Impossible to satisfy or appease":',
    options: ['Implacable', 'Docile', 'Plausible', 'Cordial'],
    correctIndex: 0,
    explanation: 'Implacable means unable to be placated or calmed.',
  },
  {
    id: 'apt-q114',
    unit: 'Verbal Ability',
    question: 'Identify the sentence using the conditional correctly:',
    options: [
      'If I would have practiced, I would succeed.',
      'If I had practiced earlier, I would have passed easily.',
      'If I practiced earlier, I will pass yesterday.',
      'Had I practice, I would pass.',
    ],
    correctIndex: 1,
    explanation: 'Third conditional structure: "If + Subject + had + V3, Subject + would have + V3".',
  },
  {
    id: 'apt-q115',
    unit: 'Verbal Ability',
    question: 'Select the correctly spelt word:',
    options: ['Accomodation', 'Acommodation', 'Accommodation', 'Accommodasion'],
    correctIndex: 2,
    explanation: '"Accommodation" contains both double c and double m.',
  },
  {
    id: 'apt-q116',
    unit: 'Verbal Ability',
    question: 'Order P, Q, R, S into a coherent paragraph:\nP: They therefore demand strict validation of both schema and edge inputs.\nQ: Financial transactions leave almost zero margin for silent rounding errors.\nR: Consequently, automated unit tests run before every code merge.\nS: Unlike static marketing pages, ledger APIs mutate real balances.',
    options: ['Q - S - P - R', 'S - P - Q - R', 'P - Q - R - S', 'R - P - S - Q'],
    correctIndex: 0,
    explanation: 'Q states the core fact, S contrasts ledger APIs ("They" in P), and R gives the final practice.',
  },
  {
    id: 'apt-q117',
    unit: 'Verbal Ability',
    question: 'Choose the closest synonym of "VERBOSE":',
    options: ['Concise', 'Wordy', 'Silent', 'Precise'],
    correctIndex: 1,
    explanation: 'Verbose means using more words than needed (wordy).',
  },
  {
    id: 'apt-q118',
    unit: 'Verbal Ability',
    question: 'Fill in with the right phrasal verb: "We must _____ the server outage before 9 AM."',
    options: ['look into', 'look up at', 'break out', 'put off'],
    correctIndex: 0,
    explanation: '"Look into" means to investigate a problem thoroughly.',
  },
  {
    id: 'apt-q119',
    unit: 'Verbal Ability',
    question: 'Which word best completes: "The speaker’s _____ summary helped every student grasp normalization in five minutes."',
    options: ['ambiguous', 'lucid', 'cryptic', 'tedious'],
    correctIndex: 1,
    explanation: 'Lucid means expressed clearly and easy to understand.',
  },
  {
    id: 'apt-q120',
    unit: 'Verbal Ability',
    question: 'Choose the antonym of "CANDID":',
    options: ['Frank', 'Guarded', 'Honest', 'Blunt'],
    correctIndex: 1,
    explanation: 'Candid means frank and open; guarded/evasive is its antonym.',
  },
];
