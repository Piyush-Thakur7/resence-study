export interface FlashcardItem {
  id: string;
  unit: string;
  front: string;
  back: string;
}

export const SEM1_FLASHCARDS: Record<string, FlashcardItem[]> = {
  'bca-1001t': [
    {
      id: 'mfcs-1',
      unit: 'Unit I',
      front: 'What three properties define an Equivalence Relation on a set A?',
      back: 'Reflexive (aRa for all a in A), Symmetric (aRb implies bRa), and Transitive (aRb and bRc implies aRc). An equivalence relation induces a partition of A into disjoint equivalence classes.',
    },
    {
      id: 'mfcs-2',
      unit: 'Unit I',
      front: 'What does Warshall’s algorithm compute for a relation R?',
      back: 'The transitive closure R⁺ of a finite relation R represented as an adjacency/Boolean matrix, in O(n³) time.',
    },
    {
      id: 'mfcs-3',
      unit: 'Unit I',
      front: 'Distinguish Injective, Surjective, and Bijective functions.',
      back: 'Injective (one-to-one): distinct inputs map to distinct outputs. Surjective (onto): range equals codomain. Bijective: both injective and surjective (invertible).',
    },
    {
      id: 'mfcs-4',
      unit: 'Unit II',
      front: 'State the Pigeonhole Principle.',
      back: 'If n + 1 or more objects are placed into n boxes, at least one box contains two or more objects.',
    },
    {
      id: 'mfcs-5',
      unit: 'Unit II',
      front: 'How do you solve a homogeneous linear recurrence with constant coefficients?',
      back: 'Form the characteristic equation by substituting aₙ = rⁿ, find its roots, and write the general solution as a linear combination of rᵢⁿ (with polynomial multipliers for repeated real roots).',
    },
    {
      id: 'mfcs-6',
      unit: 'Unit III',
      front: 'Compare an Euler graph and a Hamiltonian graph.',
      back: 'An Euler circuit traverses every edge of a connected graph exactly once (all vertices have even degree). A Hamiltonian cycle visits every vertex exactly once.',
    },
    {
      id: 'mfcs-7',
      unit: 'Unit III',
      front: 'What is a Spanning Tree of a connected graph G?',
      back: 'A subgraph of G that is a tree (connected and acyclic) and includes every vertex of G. If G has n vertices, any spanning tree has n - 1 edges.',
    },
    {
      id: 'mfcs-8',
      unit: 'Unit IV',
      front: 'State the Cayley-Hamilton Theorem.',
      back: 'Every square matrix satisfies its own characteristic equation det(A - λI) = 0; replacing λ with A gives the zero matrix, which can be used to compute A⁻¹.',
    },
  ],
  'bca-1002t': [
    {
      id: 'ca-1',
      unit: 'Unit I',
      front: 'What is the defining feature of the Von Neumann Architecture?',
      back: 'Stored-program concept: instructions and data share the same main memory and system bus, fetched sequentially by the CPU.',
    },
    {
      id: 'ca-2',
      unit: 'Unit I',
      front: 'How are Don’t Care conditions used in K-Map simplification?',
      back: 'Marked as X in the K-Map; they can be treated as 1 (in SOP) or 0 (in POS) whenever doing so forms a larger power-of-2 group and simplifies the Boolean expression.',
    },
    {
      id: 'ca-3',
      unit: 'Unit I',
      front: 'Compare Excess-3 Code and Gray Code.',
      back: 'Excess-3 is a self-complementing BCD code formed by adding 3 (0011) to each decimal digit. Gray code is a unit-distance code where successive values differ by only 1 bit.',
    },
    {
      id: 'ca-4',
      unit: 'Unit II',
      front: 'Differentiate a Multiplexer (MUX) and a Demultiplexer (DEMUX).',
      back: 'A MUX (2ⁿ-to-1) selects one of many data inputs onto a single output line using n select lines. A DEMUX (1-to-2ⁿ) routes a single input to one of 2ⁿ output lines.',
    },
    {
      id: 'ca-5',
      unit: 'Unit II',
      front: 'What problem does the J-K Flip-Flop solve compared to the SR Flip-Flop?',
      back: 'In SR, S = R = 1 is an invalid/indeterminate state. In J-K, J = K = 1 toggles the output state Q(t+1) = Q\'(t).',
    },
    {
      id: 'ca-6',
      unit: 'Unit II',
      front: 'Synchronous vs Asynchronous Binary Counter — key difference?',
      back: 'In a synchronous counter, all flip-flops share the same clock pulse simultaneously (no ripple delay). In an asynchronous (ripple) counter, each flip-flop is clocked by the previous stage.',
    },
    {
      id: 'ca-7',
      unit: 'Unit III',
      front: 'List the phases of a Basic Computer Instruction Cycle.',
      back: '1) Fetch instruction from memory (using PC & MAR), 2) Decode opcode in IR, 3) Read effective address (indirect if I=1), 4) Execute instruction.',
    },
    {
      id: 'ca-8',
      unit: 'Unit III',
      front: 'Compare RISC and CISC CPU organizations.',
      back: 'RISC uses fixed-length instructions, load/store architecture, many registers, and single-cycle execution. CISC uses variable-length instructions, complex addressing modes, and microprogrammed control.',
    },
    {
      id: 'ca-9',
      unit: 'Unit IV',
      front: 'What does Booth’s Algorithm (Unit IV) do?',
      back: 'Performs signed 2’s complement binary integer multiplication by scanning adjacent multiplier bits (Q₀, Q₋₁) to decide add, subtract, or arithmetic right shift.',
    },
    {
      id: 'ca-10',
      unit: 'Unit IV',
      front: 'Explain Direct Memory Access (DMA) vs Input-Output Processor (IOP).',
      back: 'DMA transfers blocks directly between I/O and RAM without continuous CPU intervention (cycle stealing/burst). An IOP is a specialized processor that executes its own I/O channel programs.',
    },
  ],
  'bca-1003t': [
    {
      id: 'iks-1',
      unit: 'Unit I',
      front: 'Name the Four Vedas and Six Vedangas.',
      back: 'Four Vedas: Rigveda, Yajurveda, Samaveda, Atharvaveda. Six Vedangas: Shiksha, Kalpa, Vyakarana, Nirukta, Chandas, Jyotisha.',
    },
    {
      id: 'iks-2',
      unit: 'Unit I',
      front: 'Distinguish Vedic (Astika) and Non-Vedic (Nastika) philosophical schools.',
      back: 'Vedic schools accept Vedic authority: Samkhya, Yoga, Nyaya, Vaisesika, Purva-Mimamsa, Vedanta. Non-Vedic schools reject Vedic authority: Carvaka, Buddhist, Jain.',
    },
    {
      id: 'iks-3',
      unit: 'Unit II',
      front: 'What are Bhuta Samkhya and Katapayadi systems?',
      back: 'Unique Sanskrit mnemonic systems for encoding numbers: Bhuta Samkhya uses well-known objects (e.g., netra = 2), while Katapayadi maps Sanskrit consonants to digits 0–9.',
    },
    {
      id: 'iks-4',
      unit: 'Unit II',
      front: 'Who pioneered the binary representation in Chandas Sastra?',
      back: 'Pingala (~2nd century BCE) used Laghu (short) and Guru (long) syllable patterns in prosody, forming an early binary system.',
    },
    {
      id: 'iks-5',
      unit: 'Unit III',
      front: 'What are the Sulba Sutras known for in Indian Mathematics?',
      back: 'Geometric constructions of Vedic fire altars, including early statements of the Pythagorean relationship and approximations of √2 and π.',
    },
    {
      id: 'iks-6',
      unit: 'Unit IV',
      front: 'Name key metallurgical achievements covered in IKS Unit IV.',
      back: 'Ancient zinc distillation (Zawar), corrosion-resistant iron & steel (e.g., Wootz steel), and extraction/working of copper, gold, mercury, lead, and silver.',
    },
    {
      id: 'iks-7',
      unit: 'Unit V',
      front: 'What is the Triguna System in Indian Psychology?',
      back: 'Three fundamental qualities of mind/nature: Sattva (clarity/harmony), Rajas (activity/passion), and Tamas (inertia/darkness).',
    },
  ],
  'bca-1004t': [
    {
      id: 'pst-1',
      unit: 'Unit I',
      front: 'List the 4 Problem-Solving Steps in Unit I.',
      back: '1) Understand the Problem (inputs, outputs, pre/post conditions), 2) Plan the solution (break into subproblems, algorithm), 3) Execute (implement & validate), 4) Review (efficiency & correctness).',
    },
    {
      id: 'pst-2',
      unit: 'Unit II',
      front: 'Differentiate Entry-Controlled and Exit-Controlled loops in C.',
      back: 'Entry-controlled (for, while) checks condition before body execution (0 or more runs). Exit-controlled (do-while) checks condition after body execution (at least 1 run).',
    },
    {
      id: 'pst-3',
      unit: 'Unit II',
      front: 'What are the 3 fields of IEEE 754 Single-Precision (32-bit) Floating Point?',
      back: '1-bit Sign (S), 8-bit Biased Exponent (bias = 127), and 23-bit Mantissa / Fraction.',
    },
    {
      id: 'pst-4',
      unit: 'Unit III',
      front: 'What is Sentinel-Controlled repetition?',
      back: 'An indefinite loop that keeps reading input until a special sentinel value (e.g., -1) signals the end of data.',
    },
    {
      id: 'pst-5',
      unit: 'Unit III',
      front: 'Define Armstrong Number and Perfect Number.',
      back: 'Armstrong: sum of each digit raised to the power of digit count equals the number (e.g., 153). Perfect: sum of proper divisors equals the number (e.g., 6 = 1+2+3).',
    },
    {
      id: 'pst-6',
      unit: 'Unit IV',
      front: 'Compare Sequential Search and Binary Search.',
      back: 'Sequential search scans elements one by one in O(n) on any array. Binary search halves the search space each step in O(log n), requiring a sorted array.',
    },
    {
      id: 'pst-7',
      unit: 'Unit IV',
      front: 'Why is a Function Prototype (Declaration) used in C?',
      back: 'It informs the compiler of the function’s return type and parameter types before its first call, enabling type checking even when the definition appears later.',
    },
  ],
  'bca-1005t': [
    {
      id: 'eng-1',
      unit: 'Unit I',
      front: 'How do prefixes and suffixes form derivatives?',
      back: 'Prefixes attach to the beginning of a root word to alter meaning (e.g., un-, pre-), while suffixes attach to the end and often change grammatical category (e.g., -tion, -ly).',
    },
    {
      id: 'eng-2',
      unit: 'Unit II',
      front: 'Differentiate a Phrase and a Clause.',
      back: 'A phrase lacks both a subject and a finite verb (e.g., "in the lab"). A clause contains a subject and a predicate/verb.',
    },
    {
      id: 'eng-3',
      unit: 'Unit III',
      front: 'What is a Misplaced Modifier?',
      back: 'A word or phrase placed too far from the word it modifies, creating an unintended or ambiguous meaning.',
    },
    {
      id: 'eng-4',
      unit: 'Unit IV',
      front: 'Name the three writing techniques in Unit IV (Sensible Writing).',
      back: 'Describing, Defining, and Classifying — supported by concrete examples/evidence and framed with a clear introduction and conclusion.',
    },
    {
      id: 'eng-5',
      unit: 'Unit V',
      front: 'What are the key rules of Précis Writing?',
      back: 'Condense the passage to roughly one-third of its original length, retain the core ideas objectively in third person, avoid copying full sentences verbatim, and add a concise title.',
    },
    {
      id: 'eng-6',
      unit: 'Unit VI',
      front: 'Define Intonation and Stress in Oral Communication.',
      back: 'Stress emphasizes a specific syllable or word for clarity/contrast. Intonation is the rise and fall of pitch across a sentence to convey questions, certainty, or tone.',
    },
  ],
  'bca-1006t': [
    {
      id: 'evs-1',
      unit: 'Unit I',
      front: 'Intergenerational vs Intragenerational Equity?',
      back: 'Intergenerational equity ensures fairness between present and future generations. Intragenerational equity ensures fair resource distribution among people living today.',
    },
    {
      id: 'evs-2',
      unit: 'Unit II',
      front: 'Compare In-situ and Ex-situ Biodiversity Conservation.',
      back: 'In-situ protects species in their natural habitats (National Parks, Biosphere Reserves). Ex-situ protects species outside natural habitats (Seed Banks, Botanical Gardens, Zoos).',
    },
    {
      id: 'evs-3',
      unit: 'Unit II',
      front: 'What is Ecosystem Resilience and Homeostasis?',
      back: 'Homeostasis is an ecosystem’s self-regulating balance; resilience is its capacity to absorb disturbance and recover that balance.',
    },
    {
      id: 'evs-4',
      unit: 'Unit III',
      front: 'Recall the exact years of India’s Water Act, Air Act, and Environment (Protection) Act.',
      back: 'Water Act: 1974 · Air Act: 1981 · Environment (Protection) Act: 1986.',
    },
    {
      id: 'evs-5',
      unit: 'Unit III',
      front: 'What is NAPCC and who are PAP?',
      back: 'NAPCC: India’s National Action Plan on Climate Change (8 missions including Solar, Green India). PAP: Project Affected People displaced by development who require rehabilitation and compensation.',
    },
    {
      id: 'evs-6',
      unit: 'Unit IV',
      front: 'Which pollutants cause Acid Rain vs Ozone Layer Depletion?',
      back: 'Acid Rain: SO₂ and NOₓ forming H₂SO₄/HNO₃. Ozone Depletion: CFCs and halons releasing chlorine radicals in the stratosphere.',
    },
  ],
};
