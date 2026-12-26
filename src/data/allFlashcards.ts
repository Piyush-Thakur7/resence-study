import { SEM1_FLASHCARDS, type FlashcardItem } from './sem1Flashcards';
import type { SubjectItem } from './syllabus';

const EXTRA_FLASHCARDS: Record<string, FlashcardItem[]> = {
  "bca-1001t": [
    { id: "bca-1001t-fc-1", unit: "Unit I", topic: "Equivalence Relation", front: "What 3 properties must a relation R on set A satisfy to be an Equivalence Relation?", back: "1. Reflexive: (a,a) \u2208 R \u2200 a \u2208 A. 2. Symmetric: (a,b) \u2208 R \u21d2 (b,a) \u2208 R. 3. Transitive: (a,b),(b,c) \u2208 R \u21d2 (a,c) \u2208 R." },
    { id: "bca-1001t-fc-2", unit: "Unit I", topic: "Bijective Function", front: "When is a function f: A \u2192 B called Bijective?", back: "When f is both Injective (One-to-One: f(x\u2081)=f(x\u2082) \u21d2 x\u2081=x\u2082) and Surjective (Onto: Range = Codomain). Only bijective functions are invertible." },
    { id: "bca-1001t-fc-3", unit: "Unit II", topic: "Pigeonhole Principle", front: "State the Generalized Pigeonhole Principle.", back: "If N objects are placed into k boxes, then at least one box must contain at least \u2308N/k\u2309 objects." },
    { id: "bca-1001t-fc-4", unit: "Unit III", topic: "Handshaking Lemma", front: "State the Handshaking Lemma in Graph Theory.", back: "In any undirected graph G=(V,E), the sum of degrees of all vertices equals twice the number of edges: \u2211 deg(v) = 2|E|. Thus, the number of odd-degree vertices is always even." },
    { id: "bca-1001t-fc-5", unit: "Unit IV", topic: "Rank & Nullity", front: "What is the Rank of a Matrix and Cayley-Hamilton Theorem?", back: "Rank is the maximum number of linearly independent rows/columns (order of largest non-zero minor). Cayley-Hamilton states every square matrix satisfies its own characteristic equation |A \u2212 \u03bbI| = 0." },
  ],
  "bca-1002t": [
    { id: "bca-1002t-fc-1", unit: "Unit I", topic: "K-Map", front: "What are Don\u2019t Care (X) conditions in a Karnaugh Map?", back: "Input combinations whose output never occurs or does not affect the circuit. Marking them as 1 or 0 allows larger prime implicant groupings and simpler Boolean expressions." },
    { id: "bca-1002t-fc-2", unit: "Unit II", topic: "JK vs SR Flip-Flop", front: "How does J-K Flip-Flop resolve the invalid state of S-R Flip-Flop?", back: "In S-R FF, S=1,R=1 is indeterminate. In J-K FF, J=1,K=1 causes controlled toggling (Q\u2099\u208a\u2081 = Q\u0305\u2099). Race-around condition is fixed via Master-Slave J-K FF." },
    { id: "bca-1002t-fc-3", unit: "Unit III", topic: "Addressing Modes", front: "Compare Immediate, Direct, and Indirect Addressing Modes.", back: "Immediate: operand is inside the instruction. Direct: EA = address field in instruction. Indirect: EA = memory[address field] (requires extra memory reference)." },
    { id: "bca-1002t-fc-4", unit: "Unit IV", topic: "Cache Mapping", front: "Compare Direct, Fully Associative, and Set-Associative Cache Mapping.", back: "Direct: block goes to one fixed line (j mod C). Associative: block can sit in any line (expensive parallel search). k-Way Set Associative: balances cost and conflict misses." },
    { id: "bca-1002t-fc-5", unit: "Unit IV", topic: "DMA", front: "Why is Direct Memory Access (DMA) faster than Programmed I/O?", back: "DMA lets an external controller transfer large blocks directly between I/O and RAM by holding the system bus (Cycle Stealing / Burst Mode) without CPU intervention per byte." },
  ],
  "bca-1003t": [
    { id: "bca-1003t-fc-1", unit: "Unit I", topic: "Philosophy", front: "Name the 6 Orthodox (\u0100stika) Vedic Dar\u015banas.", back: "S\u0101\u1e43khya (Kapila), Yoga (Pata\u00f1jali), Ny\u0101ya (Gautama), Vai\u015be\u1e63ika (Ka\u1e47\u0101da), P\u016brva-M\u012bm\u0101\u1e43s\u0101 (Jaimini), and Ved\u0101nta (B\u0101dar\u0101ya\u1e47a)." },
    { id: "bca-1003t-fc-2", unit: "Unit II", topic: "Pingala Binary", front: "How did \u0100c\u0101rya Pingala anticipate the Binary System?", back: "In Chanda\u1e25 \u015a\u0101stra, Pingala encoded Sanskrit poetic meters using Guru (heavy) and Laghu (light) syllables\u2014equivalent to 0/1 binary combinations and binomial coefficients (Meru Prast\u0101ra)." },
    { id: "bca-1003t-fc-3", unit: "Unit III", topic: "Astronomy", front: "What are the 5 key elements (Pa\u00f1ca-A\u1e45ga) of the Indian Calendar?", back: "Tithi (lunar day), V\u0101ra (weekday), Nak\u1e63atra (lunar mansion), Yoga (luni-solar sum), and Kara\u1e47a (half-tithi)." },
    { id: "bca-1003t-fc-4", unit: "Unit IV", topic: "Metallurgy & Town Planning", front: "Give two landmark examples of ancient Indian engineering & metallurgy.", back: "1. Harappan/Indus grid town planning with covered drainage (Dholavira/Mohenjo-daro). 2. Rustless Iron Pillar of Delhi & Wootz high-carbon crucible steel." },
  ],
  "bca-1004t": [
    { id: "bca-1004t-fc-1", unit: "Unit I", topic: "Algorithms vs Flowcharts", front: "Give 5 essential properties of a good Algorithm.", back: "1. Input (zero or more), 2. Output (at least one), 3. Definiteness (unambiguous steps), 4. Finiteness (terminates), 5. Effectiveness (basic executable operations)." },
    { id: "bca-1004t-fc-2", unit: "Unit II", topic: "Storage Classes", front: "Compare auto, static, extern, and register storage classes in C.", back: "auto: local stack default; static: preserves value across function calls; extern: links global variables across files; register: hints compiler to store in CPU register." },
    { id: "bca-1004t-fc-3", unit: "Unit III", topic: "Pointers", front: "Compare Call by Value vs Call by Reference in C.", back: "Call by Value passes a copy (original unchanged). Call by Reference passes memory addresses using pointers (*ptr), allowing the function to directly modify the caller\u2019s variables." },
    { id: "bca-1004t-fc-4", unit: "Unit IV", topic: "File Handling", front: "Differentiate fopen modes \"r\", \"w\", \"a\", and \"r+\" in C.", back: "\"r\": read-only (NULL if missing); \"w\": write (creates or truncates); \"a\": append at EOF; \"r+\": read and update existing file without truncating." },
  ],
  "bca-2001t": [
    { id: "bca-2001t-fc-1", unit: "Unit I", topic: "Mathematical Induction", front: "State the two steps of Mathematical Induction.", back: "1. Base Case: Prove P(n\u2080) is true (usually n\u2080=1). 2. Inductive Step: Assume P(k) holds and prove P(k+1) is true." },
    { id: "bca-2001t-fc-2", unit: "Unit II", topic: "Propositional Logic", front: "What is a Tautology, Contradiction, and Contingency?", back: "Tautology: always True for every truth assignment (p \u2228 \u00acp). Contradiction: always False (p \u2227 \u00acp). Contingency: neither always true nor always false." },
    { id: "bca-2001t-fc-3", unit: "Unit II", topic: "Quantifiers", front: "Differentiate Universal (\u2200) and Existential (\u2203) Quantifiers.", back: "\u2200x P(x) asserts P(x) holds for every x in the domain. \u2203x P(x) asserts P(x) holds for at least one x. Note \u00ac(\u2200x P(x)) \u2261 \u2203x \u00acP(x)." },
    { id: "bca-2001t-fc-4", unit: "Unit III", topic: "Bisection Method", front: "When can Bisection Method find a root of f(x)=0?", back: "If f(x) is continuous on [a,b] and f(a)\u00b7f(b) < 0, Bolzano\u2019s theorem guarantees at least one root inside (a,b). Each iteration halves the interval: x\u2099 = (a+b)/2." },
    { id: "bca-2001t-fc-5", unit: "Unit III", topic: "Newton-Raphson", front: "Write the Newton-Raphson iteration formula and state its convergence order.", back: "x\u2099\u208a\u2081 = x\u2099 \u2212 f(x\u2099)/f\u2032(x\u2099). It exhibits quadratic convergence (order 2) near a simple root when f\u2032(x) \u2260 0." },
    { id: "bca-2001t-fc-6", unit: "Unit IV", topic: "Simpson 1/3 Rule", front: "Write Simpson\u2019s 1/3 Rule formula and its step condition.", back: "\u222by dx \u2248 (h/3)[(y\u2080 + y\u2099) + 4(odd ordinates) + 2(even ordinates)]. Requires number of sub-intervals n to be EVEN." },
    { id: "bca-2001t-fc-7", unit: "Unit IV", topic: "Euler & RK4", front: "Why is Runge-Kutta 4th Order (RK4) preferred over Euler\u2019s Method?", back: "Euler has O(h) local/global truncation error requiring tiny step size h, whereas RK4 achieves O(h\u2074) accuracy by taking a weighted average of 4 slopes per step." },
    { id: "bca-2001t-fc-8", unit: "Unit IV", topic: "Lagrange Interpolation", front: "When is Lagrange Interpolation used over Newton Forward Interpolation?", back: "Newton Forward requires equally spaced x values, whereas Lagrange Interpolation works for BOTH equal and unequally spaced data points." },
  ],
  "bca-2002t": [
    { id: "bca-2002t-fc-1", unit: "Unit I", topic: "Arrays vs Linked Lists", front: "Compare Array and Singly Linked List on access and insertion.", back: "Array gives O(1) random access via contiguous RAM but O(n) mid-insertion. Linked List gives O(1) head/known-node insertion via pointers but O(n) sequential access." },
    { id: "bca-2002t-fc-2", unit: "Unit I", topic: "Stack & Queue", front: "Compare Stack (LIFO) vs Queue (FIFO) and name real applications.", back: "Stack: Last-In First-Out (function call stack, parenthesis check, postfix evaluation). Queue: First-In First-Out (CPU scheduling, print spooler, BFS)." },
    { id: "bca-2002t-fc-3", unit: "Unit II", topic: "Circular Queue", front: "Why do we use a Circular Queue instead of a Linear Array Queue?", back: "In a linear array queue, repeated dequeues waste front slots even when space is empty (\"false overflow\"). Circular Queue wraps rear = (rear + 1) % size." },
    { id: "bca-2002t-fc-4", unit: "Unit II", topic: "Infix to Postfix", front: "Trace Infix A + B * C to Postfix.", back: "Operator * has higher precedence than +, so B*C binds first \u21d2 ABC*+. Stacks hold operators temporarily based on precedence & associativity." },
    { id: "bca-2002t-fc-5", unit: "Unit III", topic: "Tree Traversals", front: "Write the order of Inorder, Preorder, and Postorder traversals.", back: "Preorder: Root \u2192 Left \u2192 Right. Inorder: Left \u2192 Root \u2192 Right (gives sorted output on BST!). Postorder: Left \u2192 Right \u2192 Root (used in deletion)." },
    { id: "bca-2002t-fc-6", unit: "Unit III", topic: "AVL Tree Rotations", front: "What is Balance Factor in an AVL Tree and list the 4 rotations?", back: "Balance Factor BF = Height(Left) \u2212 Height(Right), allowed values {-1, 0, +1}. Rotations to restore balance: LL (Right), RR (Left), LR (Left-Right), RL (Right-Left)." },
    { id: "bca-2002t-fc-7", unit: "Unit IV", topic: "Graph BFS vs DFS", front: "Compare BFS and DFS on data structure and use cases.", back: "BFS uses a Queue (finds shortest path in unweighted graphs). DFS uses a Stack/Recursion (cycle detection, topological sort, connected components)." },
    { id: "bca-2002t-fc-8", unit: "Unit IV", topic: "Sorting Complexity", front: "Compare Time Complexities of Merge Sort, Quick Sort, and Insertion Sort.", back: "Merge Sort: O(n log n) worst/avg/best, stable, O(n) extra space. Quick Sort: O(n log n) avg, O(n\u00b2) worst, in-place. Insertion Sort: O(n\u00b2) worst, O(n) nearly sorted." },
    { id: "bca-2002t-fc-9", unit: "Unit IV", topic: "Hashing Collisions", front: "Explain Chaining vs Open Addressing in Hashing.", back: "Separate Chaining stores colliding keys in linked lists at each bucket. Open Addressing (Linear/Quadratic Probing, Double Hashing) probes alternate slots inside the array." },
  ],
  "bca-2003t": [
    { id: "bca-2003t-fc-1", unit: "Unit I", topic: "Process vs Thread", front: "Differentiate a Process and a Thread.", back: "A Process is an independent program in execution with its own isolated address space & PCB. Threads inside the same process share code, data & heap while keeping separate registers/stacks (faster context switch)." },
    { id: "bca-2003t-fc-2", unit: "Unit I", topic: "CPU Scheduling", front: "Compare FCFS, SJF, and Round Robin scheduling.", back: "FCFS causes Convoy Effect. SJF minimizes average waiting time (optimal, risk of starvation). Round Robin gives each process a fixed time quantum q (best response time for time-sharing)." },
    { id: "bca-2003t-fc-3", unit: "Unit II", topic: "Critical Section", front: "State the 3 mandatory conditions for a valid Critical Section solution.", back: "1. Mutual Exclusion: max one process inside CS. 2. Progress: decision isn\u2019t postponed indefinitely. 3. Bounded Waiting: limit on times other processes enter before a waiting process." },
    { id: "bca-2003t-fc-4", unit: "Unit II", topic: "Semaphores", front: "Differentiate Binary Semaphore vs Counting Semaphore.", back: "Binary Semaphore (0 or 1, works like Mutex lock for mutual exclusion). Counting Semaphore spans integer N \u2265 0 to control access to N identical resource instances." },
    { id: "bca-2003t-fc-5", unit: "Unit III", topic: "Deadlock Conditions", front: "Name the 4 Coffman conditions required simultaneously for Deadlock.", back: "1. Mutual Exclusion, 2. Hold and Wait, 3. No Preemption, 4. Circular Wait. Breaking ANY one prevents deadlock." },
    { id: "bca-2003t-fc-6", unit: "Unit III", topic: "Banker\u2019s Algorithm", front: "What does Banker\u2019s Algorithm check during Deadlock Avoidance?", back: "Before granting a resource request, it simulates allocation and checks if at least one Safe Sequence exists using Need = Max \u2212 Allocation \u2264 Work." },
    { id: "bca-2003t-fc-7", unit: "Unit IV", topic: "Paging & TLB", front: "What is Internal vs External Fragmentation and how does Paging fix external fragmentation?", back: "External fragmentation wastes free memory in non-contiguous holes (variable partitions). Paging splits logical memory into equal Pages and RAM into Frames so any free frame works (0 external fragmentation)." },
    { id: "bca-2003t-fc-8", unit: "Unit IV", topic: "Page Replacement", front: "Explain Belady\u2019s Anomaly in Page Replacement.", back: "In FIFO page replacement, allocating MORE memory frames can counterintuitively cause MORE page faults! Optimal and LRU never suffer from Belady\u2019s anomaly." },
    { id: "bca-2003t-fc-9", unit: "Unit IV", topic: "Thrashing", front: "What is Thrashing in Virtual Memory?", back: "When a system spends more CPU time swapping pages between RAM and disk than executing useful instructions due to insufficient working-set frames." },
  ],
  "bca-2004t": [
    { id: "bca-2004t-fc-1", unit: "Unit I", topic: "JVM Architecture", front: "How does Java achieve Platform Independence (\"Write Once, Run Anywhere\")?", back: "javac compiles .java source into platform-neutral .class Bytecode, which any OS-specific JVM interprets/JIT-compiles at runtime." },
    { id: "bca-2004t-fc-2", unit: "Unit I", topic: "OOP Pillars", front: "Name the 4 Core Pillars of OOP.", back: "1. Encapsulation (binding data + methods with access modifiers), 2. Abstraction (hiding implementation via interfaces/abstract classes), 3. Inheritance (reusability via extends), 4. Polymorphism (one name, many forms)." },
    { id: "bca-2004t-fc-3", unit: "Unit II", topic: "Overloading vs Overriding", front: "Differentiate Method Overloading and Method Overriding in Java.", back: "Overloading: same class/name, different parameter list (compile-time polymorphism). Overriding: subclass redefines parent\u2019s exact method signature (runtime dynamic dispatch)." },
    { id: "bca-2004t-fc-4", unit: "Unit II", topic: "Abstract vs Interface", front: "Compare Abstract Class vs Interface in Java.", back: "Abstract class can have state (non-final fields), constructors, and concrete/abstract methods (single extends). Interface enforces a contract supporting multiple inheritance (implements A, B) with default/static methods." },
    { id: "bca-2004t-fc-5", unit: "Unit III", topic: "Final vs Finally vs Finalize", front: "Differentiate final, finally, and finalize() in Java.", back: "final: restricts modification (constant variable, non-overridable method, non-inheritable class). finally: block always executed after try-catch. finalize(): deprecated GC cleanup hook." },
    { id: "bca-2004t-fc-6", unit: "Unit III", topic: "Exception Hierarchy", front: "Compare Checked vs Unchecked Exceptions in Java.", back: "Checked (e.g., IOException, SQLException): verified at compile time; must catch or declare throws. Unchecked (RuntimeException subclasses like NullPointerException, ArithmeticException): checked at runtime." },
    { id: "bca-2004t-fc-7", unit: "Unit IV", topic: "Multithreading", front: "Compare extending Thread vs implementing Runnable in Java.", back: "Implementing Runnable is preferred because Java supports only single class inheritance (keeps class free to extend another class) and cleanly separates task logic from thread execution." },
    { id: "bca-2004t-fc-8", unit: "Unit IV", topic: "Thread Synchronization", front: "Why is the synchronized keyword needed in Multithreading?", back: "It acquires an object\u2019s monitor lock so only one thread executes a critical method/block at a time, preventing race conditions and data corruption." },
  ],
  "bca-2005t": [
    { id: "bca-2005t-fc-1", unit: "Unit I", topic: "HTTP & Client-Server", front: "Compare HTTP GET vs POST methods.", back: "GET appends parameters to URL (idempotent, cacheable, size-limited, bookmarkable). POST sends payload inside the HTTP request body (non-idempotent, suited for passwords/files/writes)." },
    { id: "bca-2005t-fc-2", unit: "Unit II", topic: "Semantic HTML5", front: "Why use Semantic HTML5 tags (<header>, <article>, <nav>, <footer>) over <div>?", back: "Improves screen-reader accessibility, SEO indexing, and clean document structure without relying purely on class names." },
    { id: "bca-2005t-fc-3", unit: "Unit II", topic: "CSS Box Model", front: "List the 4 layers of the CSS Box Model from inside out.", back: "Content \u2192 Padding \u2192 Border \u2192 Margin. Note box-sizing: border-box includes padding and border inside declared width/height." },
    { id: "bca-2005t-fc-4", unit: "Unit III", topic: "Flexbox vs Grid", front: "When should you use CSS Flexbox vs CSS Grid?", back: "Flexbox excels at 1-dimensional layouts (row OR column alignment/navbars). CSS Grid handles 2-dimensional layouts (simultaneous rows AND columns/page shells)." },
    { id: "bca-2005t-fc-5", unit: "Unit III", topic: "DOM Manipulation", front: "What is Event Bubbling in JavaScript?", back: "When an event triggers on a child element, it propagates upward through its ancestor elements (child \u2192 parent \u2192 body \u2192 document) unless stopped via stopPropagation()." },
    { id: "bca-2005t-fc-6", unit: "Unit IV", topic: "Async JS", front: "Compare Promises vs async/await in JavaScript.", back: "Promises wrap future values with .then()/.catch() chaining. async/await provides cleaner synchronous-looking syntax over Promises with standard try/catch error handling." },
  ],
  "bca-2006t": [
    { id: "bca-2006t-fc-1", unit: "Unit I", topic: "Preamble", front: "Name the key ideals declared in the Preamble of the Indian Constitution.", back: "Sovereign, Socialist, Secular, Democratic Republic guaranteeing Justice, Liberty, Equality, and Fraternity (Socialist, Secular & Integrity added by 42nd Amendment, 1976)." },
    { id: "bca-2006t-fc-2", unit: "Unit II", topic: "Fundamental Rights", front: "List the 6 Fundamental Rights (Articles 12\u201335).", back: "Right to Equality (14\u201318), Freedom (19\u201322), Against Exploitation (23\u201324), Freedom of Religion (25\u201328), Cultural & Educational Rights (29\u201330), Constitutional Remedies (Art. 32)." },
    { id: "bca-2006t-fc-3", unit: "Unit II", topic: "Article 32 Writs", front: "Name the 5 Writs issued under Article 32 / 226.", back: "Habeas Corpus, Mandamus, Prohibition, Certiorari, and Quo Warranto. Dr. Ambedkar called Art. 32 the \"Heart and Soul\" of the Constitution." },
    { id: "bca-2006t-fc-4", unit: "Unit III", topic: "FR vs DPSP", front: "Differentiate Fundamental Rights (Part III) and DPSP (Part IV).", back: "Fundamental Rights are negative obligations on the State and Justiciable (enforceable in courts). DPSPs are positive welfare guidelines and Non-Justiciable." },
    { id: "bca-2006t-fc-5", unit: "Unit IV", topic: "Fundamental Duties", front: "Under which Article and Amendment were Fundamental Duties added?", back: "Article 51A (Part IV-A), added by the 42nd Constitutional Amendment Act, 1976 (Swaran Singh Committee); currently 11 duties after 86th Amendment." },
    { id: "bca-2006t-fc-6", unit: "Unit IV", topic: "Parliament & President", front: "Differentiate Money Bill (Art. 110) and Ordinary Bill.", back: "Money Bill deals strictly with taxes/Consolidated Fund, needs President\u2019s prior nod, originates only in Lok Sabha, and Rajya Sabha can hold it max 14 days (cannot reject/amend)." },
  ],
  "bca-3001t": [
    { id: "bca-3001t-fc-1", unit: "Unit 1", topic: "Central Tendency", front: "Write the empirical relationship between Mean, Median, and Mode.", back: "Mode \u2248 3 \u00d7 Median \u2212 2 \u00d7 Mean (for moderately skewed unimodal distributions). Also AM \u2265 GM \u2265 HM." },
    { id: "bca-3001t-fc-2", unit: "Unit 1", topic: "Dispersion", front: "Write the formula for Coefficient of Variation (CV).", back: "CV = (\u03c3 / x\u0304) \u00d7 100%. Lower CV indicates higher consistency/stability across two datasets with different units or means." },
    { id: "bca-3001t-fc-3", unit: "Unit 2", topic: "Correlation", front: "State the range and interpretation of Karl Pearson\u2019s Correlation Coefficient r.", back: "\u22121 \u2264 r \u2264 +1. r = +1 perfect positive linear; r = \u22121 perfect negative; r = 0 no linear correlation (does NOT prove zero non-linear relation or independence)." },
    { id: "bca-3001t-fc-4", unit: "Unit 2", topic: "Regression Lines", front: "State the relationship between r and regression coefficients b\u1d67\u2093, b\u2093\u1d67.", back: "r = \u00b1\u221a(b\u1d67\u2093 \u00b7 b\u2093\u1d67), sharing the exact same sign as both regression slopes. Note geometric property: |b\u1d67\u2093 \u00b7 b\u2093\u1d67| \u2264 1." },
    { id: "bca-3001t-fc-5", unit: "Unit 3", topic: "Bayes Theorem", front: "Write Bayes\u2019 Theorem for updating prior probabilities.", back: "P(A\u1d62|B) = [P(A\u1d62)\u00b7P(B|A\u1d62)] / \u2211[P(A\u2c7c)\u00b7P(B|A\u2c7c)]. Used heavily in spam filtering, medical diagnostics, and Naive Bayes." },
    { id: "bca-3001t-fc-6", unit: "Unit 3", topic: "Distributions", front: "Compare Binomial, Poisson, and Normal distributions.", back: "Binomial (discrete, fixed n trials, Mean=np, Var=npq). Poisson (discrete rare events, Mean=Var=\u03bb). Normal (continuous bell curve, symmetric \u03bc=Median=Mode)." },
    { id: "bca-3001t-fc-7", unit: "Unit 4", topic: "Type I vs Type II Error", front: "Differentiate Type I (\u03b1) and Type II (\u03b2) Errors in Hypothesis Testing.", back: "Type I Error (\u03b1): Rejecting a TRUE null hypothesis H\u2080 (False Positive). Type II Error (\u03b2): Failing to reject a FALSE H\u2080 (False Negative). Power = 1 \u2212 \u03b2." },
    { id: "bca-3001t-fc-8", unit: "Unit 4", topic: "t-Test vs Z-Test", front: "When do you use Student\u2019s t-test instead of Z-test?", back: "Use t-test when population standard deviation \u03c3 is unknown AND sample size is small (n < 30), using df = n \u2212 1." },
  ],
  "bca-3002t": [
    { id: "bca-3002t-fc-1", unit: "Unit 1", topic: "Schema vs Instance", front: "Differentiate Database Schema and Database Instance.", back: "Schema is the stable logical blueprint/design of tables and constraints. Instance is the actual snapshot of data rows stored at a specific moment." },
    { id: "bca-3002t-fc-2", unit: "Unit 1", topic: "3-Schema Architecture", front: "Define Physical vs Logical Data Independence.", back: "Physical: change disk files/indexes without altering tables/queries. Logical: alter conceptual tables/columns without breaking external user views or apps." },
    { id: "bca-3002t-fc-3", unit: "Unit 1", topic: "ER Weak Entity", front: "What defines a Weak Entity Set in an ER Diagram?", back: "An entity lacking its own primary key, identified by combining its Partial Key (dashed underline) with an Owner Entity\u2019s key via a Double Diamond (total participation)." },
    { id: "bca-3002t-fc-4", unit: "Unit 2", topic: "Keys & Nulls", front: "Can a Candidate Key or Foreign Key contain NULL?", back: "Primary Key: NEVER NULL. Candidate Key is minimal unique identifier. Foreign Key: CAN contain NULL and duplicates unless NOT NULL/UNIQUE is specified." },
    { id: "bca-3002t-fc-5", unit: "Unit 2", topic: "Relational Algebra", front: "Differentiate Selection (\u03c3) and Projection (\u03c0).", back: "Selection (\u03c3) filters horizontal rows matching a predicate (e.g. \u03c3_Marks>80). Projection (\u03c0) extracts vertical columns and eliminates duplicates in pure algebra." },
    { id: "bca-3002t-fc-6", unit: "Unit 2", topic: "Joins", front: "Compare Equi Join vs Natural Join vs Left Outer Join.", back: "Equi Join matches equality (=) keeping both join columns. Natural Join matches identically named columns and drops duplicate column. Left Outer keeps all left rows + NULLs where right has no match." },
    { id: "bca-3002t-fc-7", unit: "Unit 3", topic: "Normalization", front: "Summarize 1NF, 2NF, 3NF, and BCNF in one line each.", back: "1NF: Atomic values (no multivalued cells). 2NF: 1NF + no Partial Dependency on proper subset of candidate key. 3NF: 2NF + no Transitive Dependency. BCNF: For every X\u2192Y (non-trivial), X MUST be a Super Key." },
    { id: "bca-3002t-fc-8", unit: "Unit 3", topic: "Armstrong\u2019s Axioms", front: "Name the 3 primary rules of Armstrong\u2019s Axioms.", back: "1. Reflexivity (Y\u2286X \u21d2 X\u2192Y). 2. Augmentation (X\u2192Y \u21d2 XZ\u2192YZ). 3. Transitivity (X\u2192Y and Y\u2192Z \u21d2 X\u2192Z)." },
    { id: "bca-3002t-fc-9", unit: "Unit 4", topic: "ACID Properties", front: "State all 4 ACID transaction properties.", back: "Atomicity (all-or-nothing), Consistency (preserves integrity rules), Isolation (concurrent transactions don\u2019t corrupt each other), Durability (committed changes survive crashes)." },
    { id: "bca-3002t-fc-10", unit: "Unit 4", topic: "2PL & Deadlock", front: "How does Strict Two-Phase Locking (2PL) work and prevent Cascading Rollbacks?", back: "Growing phase acquires locks; Shrinking phase releases them. Strict 2PL holds all exclusive (X) locks until COMMIT/ABORT, eliminating dirty reads & cascading rollbacks (though deadlocks can still occur)." },
  ],
  "bca-3003t": [
    { id: "bca-3003t-fc-1", unit: "Unit I", topic: "SDLC Models", front: "Compare Waterfall Model vs Iterative/Spiral Model.", back: "Waterfall is sequential with frozen requirements (suited for stable systems). Spiral combines prototyping with formal Risk Analysis in every loop (great for large, high-risk systems)." },
    { id: "bca-3003t-fc-2", unit: "Unit I", topic: "Agile & Scrum", front: "List the key roles and ceremonies in Scrum Agile.", back: "Roles: Product Owner, Scrum Master, Dev Team. Ceremonies: Sprint Planning, Daily Stand-up (15 min), Sprint Review, Sprint Retrospective." },
    { id: "bca-3003t-fc-3", unit: "Unit II", topic: "SRS Document", front: "Name 5 essential characteristics of a good SRS (IEEE 830).", back: "Correct, Unambiguous, Complete, Consistent, Verifiable, Modifiable, and Traceable." },
    { id: "bca-3003t-fc-4", unit: "Unit II", topic: "Cohesion & Coupling", front: "Why do we aim for High Cohesion and Low Coupling?", back: "High Cohesion keeps related responsibilities inside one module; Low Coupling minimizes inter-module dependency, making code easier to test, maintain, and modify." },
    { id: "bca-3003t-fc-5", unit: "Unit III", topic: "COCOMO Model", front: "Differentiate Organic, Semi-Detached, and Embedded projects in COCOMO.", back: "Organic: small team, familiar problem (<50 KLOC). Semi-Detached: medium mixed team. Embedded: strict hardware/real-time constraints (highest complexity)." },
    { id: "bca-3003t-fc-6", unit: "Unit IV", topic: "Testing Levels", front: "Trace V-Model / Testing Levels from smallest to largest.", back: "Unit Testing \u2192 Integration Testing (Top-down/Bottom-up) \u2192 System Testing \u2192 Acceptance Testing (Alpha at dev site, Beta at user site)." },
    { id: "bca-3003t-fc-7", unit: "Unit IV", topic: "Black-Box vs White-Box", front: "Differentiate Black-Box and White-Box Testing techniques.", back: "Black-Box tests functional behavior from specs (Equivalence Partitioning, Boundary Value Analysis). White-Box inspects internal code/paths (Statement, Branch, Path coverage)." },
  ],
  "bca-3004t": [
    { id: "bca-3004t-fc-1", unit: "Unit I", topic: "Feature Types", front: "Differentiate Nominal, Ordinal, Interval, and Ratio features.", back: "Nominal: unordered categories (City). Ordinal: ordered categories (Low/Med/High). Interval: numeric differences meaningful, no true zero (\u00b0C). Ratio: true zero & meaningful ratios (Weight, Salary)." },
    { id: "bca-3004t-fc-2", unit: "Unit II", topic: "Missing Values", front: "Compare MCAR, MAR, and MNAR missing data mechanisms.", back: "MCAR: missing completely at random. MAR: missingness depends on other observed columns. MNAR: missingness depends on the unobserved value itself (hardest bias)." },
    { id: "bca-3004t-fc-3", unit: "Unit II", topic: "Feature Scaling", front: "Compare Min-Max Normalization vs Z-Score Standardization.", back: "Min-Max rescales to [0,1] (sensitive to outliers; great for bounded/image data). Standardization shifts mean=0, std=1 (preserves outlier tail; ideal for SVM/PCA/Logistic)." },
    { id: "bca-3004t-fc-4", unit: "Unit III", topic: "Encoding Categorical Data", front: "When use One-Hot Encoding vs Ordinal/Target Encoding?", back: "One-Hot for low-cardinality nominal categories (avoids fake ordering). Ordinal for ranked categories. Target/Frequency encoding for high-cardinality columns to avoid curse of dimensionality." },
    { id: "bca-3004t-fc-5", unit: "Unit IV", topic: "Filter vs Wrapper vs Embedded", front: "Compare the 3 Feature Selection strategies.", back: "Filter: fast statistical score (Chi\u00b2, Correlation). Wrapper: evaluates feature subsets with actual model (RFE \u2014 accurate, slow). Embedded: performs selection during training (Lasso L1, Tree Importance)." },
    { id: "bca-3004t-fc-6", unit: "Unit IV", topic: "PCA", front: "How does PCA perform Dimensionality Reduction?", back: "Finds orthogonal Principal Components (eigenvectors of covariance matrix) maximizing retained data variance, projecting high-D features onto top k components." },
  ],
  "bca-3005t": [
    { id: "bca-3005t-fc-1", unit: "Unit I", topic: "Cell Referencing", front: "Differentiate Relative (A1), Absolute ($A$1), and Mixed cell references.", back: "Relative (A1) shifts on copy/drag. Absolute ($A$1) locks both row & column (ideal for tax rates/constants). Mixed ($A1 or A$1) locks only one axis." },
    { id: "bca-3005t-fc-2", unit: "Unit II", topic: "Lookup Functions", front: "Compare VLOOKUP limitations with XLOOKUP / INDEX-MATCH.", back: "VLOOKUP can only look rightward, breaks if columns shift (hardcoded column index), and defaults to approximate match. INDEX-MATCH / XLOOKUP works in any direction and survives column insertions." },
    { id: "bca-3005t-fc-3", unit: "Unit III", topic: "Pivot Tables", front: "What are the 4 Drop Zones of a Spreadsheet Pivot Table?", back: "Filters (global slice), Rows (vertical categories), Columns (horizontal breakdown), and Values (SUM, COUNT, AVERAGE aggregations)." },
    { id: "bca-3005t-fc-4", unit: "Unit IV", topic: "What-If Analysis", front: "Compare Goal Seek vs Solver in Spreadsheet Analytics.", back: "Goal Seek varies ONE input cell to hit a single target output. Solver optimizes (min/max/target) an objective cell across MULTIPLE variables subject to constraints." },
    { id: "bca-3005t-fc-5", unit: "Unit IV", topic: "Data Cleaning", front: "Name 4 essential Excel text/cleaning functions.", back: "TRIM() removes extra spaces, CLEAN() strips non-printable chars, SUBSTITUTE() replaces strings, and TEXTSPLIT() / Flash Fill separates combined fields." },
  ],
  "bca-3006t": [
    { id: "bca-3006t-fc-1", unit: "Unit I", topic: "DOM vs Virtual DOM", front: "How does React\u2019s Virtual DOM improve UI updates?", back: "React updates a lightweight in-memory JS tree, diffs old vs new states (Reconciliation), and batches minimal changes to the real browser DOM." },
    { id: "bca-3006t-fc-2", unit: "Unit II", topic: "JSX & Components", front: "What rules must JSX obey inside React functional components?", back: "Must return a single root parent element (or Fragment <>...</>), use camelCase attributes (className, onClick), close all tags, and embed JS inside {braces}." },
    { id: "bca-3006t-fc-3", unit: "Unit II", topic: "Props vs State", front: "Compare Props and State in React.", back: "Props are immutable read-only inputs passed from parent to child. State is mutable internal memory managed inside a component via hooks like useState()." },
    { id: "bca-3006t-fc-4", unit: "Unit III", topic: "useState vs useEffect", front: "Explain the purpose of React\u2019s useEffect dependency array.", back: "No array: runs every render. Empty []: runs once on mount. [dep]: runs on mount and whenever dep changes. Return a cleanup function to clear timers/subscriptions." },
    { id: "bca-3006t-fc-5", unit: "Unit IV", topic: "REST & Fetch", front: "What are the 4 primary HTTP methods in CRUD REST APIs?", back: "POST (Create), GET (Read), PUT/PATCH (Update), and DELETE (Delete)." },
  ],
  "bca-3007t": [
    { id: "bca-3007t-fc-1", unit: "Unit I", topic: "Mutable vs Immutable", front: "Classify Python\u2019s core collections as Mutable or Immutable.", back: "Mutable: list, dict, set. Immutable: int, float, str, tuple, frozenset (can be dict keys if hashable)." },
    { id: "bca-3007t-fc-2", unit: "Unit II", topic: "List vs Tuple", front: "Why are Python Tuples faster and safer than Lists for fixed records?", back: "Tuples use a single immutable memory block, avoid over-allocation overhead, protect records from accidental mutation, and can serve as dictionary keys/set members." },
    { id: "bca-3007t-fc-3", unit: "Unit II", topic: "*args vs **kwargs", front: "What do *args and **kwargs capture in a Python function?", back: "*args packs variable positional arguments into a tuple; **kwargs packs variable keyword arguments into a dictionary." },
    { id: "bca-3007t-fc-4", unit: "Unit III", topic: "Generators & Decorators", front: "What does the yield keyword do in Python?", back: "yield turns a function into a lazy Generator that pauses state and produces items one-by-one on demand, saving massive memory over building full lists." },
    { id: "bca-3007t-fc-5", unit: "Unit IV", topic: "NumPy & Pandas", front: "Why are NumPy arrays faster than standard Python lists?", back: "NumPy stores homogeneous C-typed elements contiguously in memory and executes vectorized C/SIMD loops without Python interpreter type-checking per element." },
  ],
  "bca-4001t": [
    { id: "bca-4001t-fc-1", unit: "Unit I", topic: "Entrepreneur vs Intrapreneur", front: "Compare an Entrepreneur and an Intrapreneur.", back: "An Entrepreneur launches an independent venture bearing personal risk and reward. An Intrapreneur innovates products/ventures INSIDE an established company using corporate resources." },
    { id: "bca-4001t-fc-2", unit: "Unit II", topic: "Lean Startup & MVP", front: "What is a Minimum Viable Product (MVP) in Lean Startup?", back: "The simplest functional version of a product built with minimum effort to validate customer demand and collect feedback via Build\u2013Measure\u2013Learn loops." },
    { id: "bca-4001t-fc-3", unit: "Unit III", topic: "Business Model Canvas", front: "Name 5 of the 9 blocks in Osterwalder\u2019s Business Model Canvas.", back: "Value Propositions, Customer Segments, Channels, Customer Relationships, Revenue Streams (plus Key Activities, Resources, Partners, Cost Structure)." },
    { id: "bca-4001t-fc-4", unit: "Unit IV", topic: "Angel vs VC Funding", front: "Compare Angel Investors vs Venture Capitalists (VCs).", back: "Angels invest personal wealth in early/seed-stage startups (smaller cheques, mentoring). VCs invest pooled institutional funds in scaling startups taking larger equity/board seats." },
    { id: "bca-4001t-fc-5", unit: "Unit IV", topic: "Intellectual Property", front: "Differentiate Patent, Trademark, and Copyright.", back: "Patent protects novel inventions (20 yrs). Trademark protects brand names/logos (renewable indefinitely). Copyright protects original creative works (code, text, art)." },
  ],
  "bca-4002t": [
    { id: "bca-4002t-fc-1", unit: "Unit I", topic: "OSI 7 Layers", front: "Recall all 7 OSI layers from Bottom (Layer 1) to Top (Layer 7).", back: "1 Physical, 2 Data Link, 3 Network, 4 Transport, 5 Session, 6 Presentation, 7 Application." },
    { id: "bca-4002t-fc-2", unit: "Unit I", topic: "TCP vs UDP", front: "Compare TCP and UDP across reliability, overhead, and use cases.", back: "TCP: connection-oriented, reliable ACKs, congestion control (HTTP, Email, FTP). UDP: connectionless, fast, low header overhead, no retransmission (DNS, Video streaming, VoIP)." },
    { id: "bca-4002t-fc-3", unit: "Unit II", topic: "Sliding Window ARQ", front: "Compare Go-Back-N and Selective Repeat ARQ.", back: "Go-Back-N discards all out-of-order frames after a lost frame and retransmits N frames. Selective Repeat buffers valid out-of-order frames and resends only missing frames." },
    { id: "bca-4002t-fc-4", unit: "Unit III", topic: "IPv4 vs IPv6 & CIDR", front: "How many bits are in IPv4 vs IPv6, and what does a /26 CIDR mask allow?", back: "IPv4 = 32-bit, IPv6 = 128-bit. /26 leaves 6 host bits \u21d2 2\u2076 \u2212 2 = 62 usable hosts per subnet (mask 255.255.255.192)." },
    { id: "bca-4002t-fc-5", unit: "Unit III", topic: "Routing Algorithms", front: "Compare Distance Vector (RIP) vs Link State (OSPF) routing.", back: "Distance Vector shares whole distance table only with neighbors (Bellman-Ford, count-to-infinity risk). Link State floods LSPs to all routers to build full topology (Dijkstra)." },
    { id: "bca-4002t-fc-6", unit: "Unit IV", topic: "TCP 3-Way Handshake", front: "Trace the TCP 3-Way Handshake steps.", back: "1. Client sends SYN(seq=x). 2. Server replies SYN-ACK(seq=y, ack=x+1). 3. Client sends ACK(ack=y+1) \u21d2 Connection Established." },
    { id: "bca-4002t-fc-7", unit: "Unit IV", topic: "DNS & ARP", front: "Differentiate DNS and ARP.", back: "DNS resolves human Domain Names (resence.in) to IP addresses. ARP resolves a known local IP address to its physical Layer-2 MAC address." },
  ],
  "bca-4003t": [
    { id: "bca-4003t-fc-1", unit: "Unit I", topic: "Asymptotic Notations", front: "Compare Big-O, Omega (\u03a9), and Theta (\u0398) notations.", back: "O(g): asymptotic upper bound (worst case). \u03a9(g): lower bound (best case). \u0398(g): tight both upper & lower bound." },
    { id: "bca-4003t-fc-2", unit: "Unit I", topic: "Master Theorem", front: "Write the 3 cases of Master Theorem for T(n) = aT(n/b) + f(n).", back: "Compare f(n) vs n^(log_b a): Case 1: n^(log_b a) dominates \u21d2 \u0398(n^(log_b a)). Case 2: equal \u21d2 \u0398(n^(log_b a) log n). Case 3: f(n) dominates + regularity \u21d2 \u0398(f(n))." },
    { id: "bca-4003t-fc-3", unit: "Unit II", topic: "Divide & Conquer vs DP", front: "Differentiate Divide & Conquer and Dynamic Programming.", back: "D&C solves independent non-overlapping subproblems (Merge Sort). DP solves OVERLAPPING subproblems storing sub-results via Memoization/Tabulation to prevent recomputation." },
    { id: "bca-4003t-fc-4", unit: "Unit II", topic: "Greedy Choice", front: "Compare 0/1 Knapsack vs Fractional Knapsack.", back: "Fractional Knapsack allows breaking items \u21d2 solved optimally in O(n log n) via Greedy (value/weight ratio). 0/1 Knapsack prohibits fractions \u21d2 Greedy fails; requires Dynamic Programming O(nW)." },
    { id: "bca-4003t-fc-5", unit: "Unit III", topic: "MST Algorithms", front: "Compare Prim\u2019s vs Kruskal\u2019s Minimum Spanning Tree algorithm.", back: "Prim\u2019s grows a single connected tree from a vertex (best for dense graphs). Kruskal\u2019s sorts all edges and merges disjoint sets via Union-Find (best for sparse graphs)." },
    { id: "bca-4003t-fc-6", unit: "Unit III", topic: "Dijkstra vs Bellman-Ford", front: "Why does Dijkstra fail on negative edge weights while Bellman-Ford works?", back: "Dijkstra greedily locks finalized vertices assuming path lengths never shrink. Bellman-Ford relaxes all edges |V|\u22121 times, handling negative edges AND detecting negative cycles." },
    { id: "bca-4003t-fc-7", unit: "Unit IV", topic: "P vs NP vs NP-Complete", front: "Define P, NP, NP-Hard, and NP-Complete.", back: "P: solvable in polynomial time. NP: verifiable in polynomial time. NP-Hard: at least as hard as any NP problem. NP-Complete: both in NP and NP-Hard (e.g., SAT, TSP decision)." },
  ],
  "bca-4004t": [
    { id: "bca-4004t-fc-1", unit: "Unit I", topic: "Intelligent Agents", front: "Distinguish Simple Reflex, Model-Based, Goal-Based, and Utility-Based Agents.", back: "Reflex acts strictly on current percept. Model tracks internal state. Goal checks target reachability. Utility maximizes expected happiness across competing goals." },
    { id: "bca-4004t-fc-2", unit: "Unit II", topic: "Informed Search", front: "Why is A* Search optimal when using an admissible heuristic h(n)?", back: "A* minimizes f(n) = g(n) + h(n). An admissible heuristic never overestimates true goal cost (h(n) \u2264 h*(n)), guaranteeing A* finds the lowest-cost path first." },
    { id: "bca-4004t-fc-3", unit: "Unit II", topic: "Alpha-Beta Pruning", front: "What does Alpha-Beta Pruning accomplish inside Minimax Search?", back: "Prunes game-tree branches that cannot influence the final Minimax choice, doubling effective search depth without changing the optimal move." },
    { id: "bca-4004t-fc-4", unit: "Unit III", topic: "Propositional vs FOL", front: "Why is First-Order Logic (FOL) more expressive than Propositional Logic?", back: "FOL introduces Objects, Predicates, Relations, Variables, and Quantifiers (\u2200, \u2203), whereas Propositional Logic only represents atomic true/false facts." },
    { id: "bca-4004t-fc-5", unit: "Unit IV", topic: "Bayesian Networks", front: "What does a Bayesian Network (DAG) represent?", back: "A Directed Acyclic Graph encoding Conditional Independence and Joint Probability Distributions among random variables for uncertain reasoning." },
  ],
  "bca-4005t": [
    { id: "bca-4005t-fc-1", unit: "Unit I", topic: "ML Paradigms", front: "Compare Supervised, Unsupervised, and Reinforcement Learning.", back: "Supervised trains on labeled (X, y) pairs (Regression/Classification). Unsupervised finds hidden structure in unlabeled X (Clustering/PCA). RL learns actions from environment Rewards." },
    { id: "bca-4005t-fc-2", unit: "Unit II", topic: "Bias-Variance Tradeoff", front: "Differentiate Underfitting (High Bias) vs Overfitting (High Variance).", back: "Underfitting is too simple to capture signal (poor train & test score). Overfitting memorizes training noise (near 100% train, poor test generalization)." },
    { id: "bca-4005t-fc-3", unit: "Unit II", topic: "Gradient Descent", front: "Compare Batch, Stochastic (SGD), and Mini-Batch Gradient Descent.", back: "Batch uses all N samples per step (stable, slow). SGD uses 1 sample (noisy, fast). Mini-batch uses 32\u2013256 samples (GPU-friendly best balance)." },
    { id: "bca-4005t-fc-4", unit: "Unit III", topic: "Logistic Regression", front: "Why does Logistic Regression use the Sigmoid function \u03c3(z) = 1/(1+e\u207b\u1dbb)?", back: "Maps unbounded linear score z \u2208 (\u2212\u221e, +\u221e) smoothly into a probability [0, 1] for binary classification with Log-Loss/Cross-Entropy." },
    { id: "bca-4005t-fc-5", unit: "Unit IV", topic: "Bagging vs Boosting", front: "Compare Random Forest (Bagging) vs XGBoost/AdaBoost (Boosting).", back: "Bagging trains deep trees independently in parallel on bootstrap samples (reduces Variance). Boosting trains shallow trees sequentially correcting previous errors (reduces Bias)." },
    { id: "bca-4005t-fc-6", unit: "Unit IV", topic: "Evaluation Metrics", front: "When is Precision more critical than Recall, and what is F1-Score?", back: "High Precision avoids False Positives (spam filter). High Recall avoids False Negatives (cancer detection). F1 = 2\u00b7P\u00b7R/(P+R) is their harmonic mean." },
  ],
  "bba-cc101": [
    { id: "bba-cc101-fc-1", unit: "Unit 1", topic: "Fayol\u2019s Principles", front: "Name 5 of Henri Fayol\u2019s 14 Principles of Management.", back: "Division of Work, Authority & Responsibility, Unity of Command (one boss), Unity of Direction, Scalar Chain, Equity, and Esprit de Corps." },
    { id: "bba-cc101-fc-2", unit: "Unit 1", topic: "POSDCORB", front: "Expand Luther Gulick\u2019s acronym POSDCORB.", back: "Planning, Organizing, Staffing, Directing, Coordinating, Reporting, and Budgeting." },
    { id: "bba-cc101-fc-3", unit: "Unit 2", topic: "MBO", front: "What is Management by Objectives (MBO)?", back: "Introduced by Peter Drucker: managers and employees jointly define measurable goals, track progress periodically, and evaluate results rather than activities." },
    { id: "bba-cc101-fc-4", unit: "Unit 2", topic: "Delegation vs Decentralization", front: "Differentiate Delegation of Authority and Decentralization.", back: "Delegation is an individual superior assigning work + authority to a subordinate (obligatory in daily work). Decentralization systematically disperses decision power down the entire organization." },
    { id: "bba-cc101-fc-5", unit: "Unit 3", topic: "Motivation Theories", front: "Compare Maslow\u2019s Need Hierarchy and Herzberg\u2019s Two-Factor Theory.", back: "Maslow orders 5 needs (Physiological \u2192 Self-Actualization). Herzberg separates Hygiene factors (salary, policy \u2014 prevent dissatisfaction) from Motivators (recognition, growth \u2014 drive satisfaction)." },
    { id: "bba-cc101-fc-6", unit: "Unit 3", topic: "Controlling", front: "List the 4 steps of the Controlling process.", back: "1. Setting Performance Standards, 2. Measuring Actual Performance, 3. Comparing Actual vs Standards, 4. Taking Corrective Action." },
  ],
  "bba-cc102": [
    { id: "bba-cc102-fc-1", unit: "Unit 1", topic: "Accounting Equation", front: "Write the fundamental Accounting Equation and Golden Rules.", back: "Assets = Liabilities + Capital. Personal: Debit receiver, Credit giver. Real: Debit what comes in, Credit what goes out. Nominal: Debit expenses/losses, Credit incomes/gains." },
    { id: "bba-cc102-fc-2", unit: "Unit 2", topic: "Trial Balance", front: "Which errors are NOT disclosed by a tallying Trial Balance?", back: "Errors of Principle (capital treated as revenue), Complete Omission, Compensating errors, and Wrong amount posted cleanly on both Debit & Credit sides." },
    { id: "bba-cc102-fc-3", unit: "Unit 3", topic: "Depreciation", front: "Compare Straight Line Method (SLM) vs Written Down Value (WDV).", back: "SLM charges fixed equal depreciation yearly on original cost. WDV charges a fixed % on diminishing book value yearly (tax-recognized in India; balances high later repair costs)." },
    { id: "bba-cc102-fc-4", unit: "Unit 4", topic: "Final Accounts", front: "Compare Trading A/c, P&L A/c, and Balance Sheet.", back: "Trading A/c finds Gross Profit (direct costs/sales). P&L A/c finds Net Profit (indirect admin/selling). Balance Sheet shows financial position (Assets vs Liabilities) ON a specific date." },
  ],
  "bba-cc103": [
    { id: "bba-cc103-fc-1", unit: "Unit 1", topic: "Measures of Dispersion", front: "Compare Range, Quartile Deviation, and Standard Deviation.", back: "Range = L \u2212 S (unstable). QD = (Q\u2083 \u2212 Q\u2081)/2 (resistant to extremes). Standard Deviation \u03c3 measures exact dispersion around Mean (ideal for inference)." },
    { id: "bba-cc103-fc-2", unit: "Unit 2", topic: "Index Numbers", front: "Why is Fisher\u2019s Index Number called the \"Ideal Index\"?", back: "Fisher\u2019s Index = \u221a(Laspeyres \u00d7 Paasche). It uniquely satisfies BOTH the Time Reversal Test and Factor Reversal Test." },
    { id: "bba-cc103-fc-3", unit: "Unit 3", topic: "Skewness", front: "Compare Positive vs Negative Skewness in terms of Mean, Median, Mode.", back: "Positive skew (right tail): Mean > Median > Mode. Negative skew (left tail): Mean < Median < Mode. Symmetrical: Mean = Median = Mode." },
    { id: "bba-cc103-fc-4", unit: "Unit 4", topic: "Syllogism & Logic", front: "Differentiate Deductive vs Inductive Reasoning.", back: "Deductive moves from general rules to certain specific conclusions (\"All A are B\"). Inductive generalizes probable rules from observed patterns." },
  ],
  "bba-cc201": [
    { id: "bba-cc201-fc-1", unit: "Unit 1", topic: "OB Models", front: "Name the 4 classic Organizational Behaviour Models (Keith Davis).", back: "Autocratic (power), Custodial (economic security), Supportive (leadership/growth), and Collegial (partnership/teamwork)." },
    { id: "bba-cc201-fc-2", unit: "Unit 2", topic: "Tuckman\u2019s Stages", front: "List Tuckman\u2019s 5 Stages of Group Development.", back: "1. Forming, 2. Storming (conflict), 3. Norming (cohesion), 4. Performing (productivity), 5. Adjourning (disbanding)." },
    { id: "bba-cc201-fc-3", unit: "Unit 3", topic: "Johari Window", front: "Name the 4 quadrants of the Johari Window.", back: "Open/Arena (known to self & others), Blind Spot (known to others only), Hidden/Facade (known to self only), Unknown (to neither)." },
    { id: "bba-cc201-fc-4", unit: "Unit 4", topic: "Change Management", front: "Explain Kurt Lewin\u2019s 3-Step Change Model.", back: "1. Unfreeze (create urgency & overcome inertia), 2. Change/Move (implement new behaviours/processes), 3. Refreeze (reinforce and stabilize the new culture)." },
  ],
  "bba-cc202": [
    { id: "bba-cc202-fc-1", unit: "Unit 1", topic: "STP Framework", front: "Explain Segmentation, Targeting, and Positioning (STP).", back: "Segmentation splits market into distinct groups; Targeting picks attractive segments; Positioning crafts a distinct image in the buyer\u2019s mind." },
    { id: "bba-cc202-fc-2", unit: "Unit 2", topic: "4Ps vs 7Ps", front: "Name the 4Ps of Marketing Mix and the extra 3Ps for Services.", back: "Product, Price, Place, Promotion. Service Marketing adds: People, Process, and Physical Evidence." },
    { id: "bba-cc202-fc-3", unit: "Unit 3", topic: "PLC Stages", front: "List the 4 Stages of Product Life Cycle (PLC) and profit behaviour.", back: "Introduction (high cost, negative/low profit) \u2192 Growth (rising sales/profit) \u2192 Maturity (peak sales, fierce competition) \u2192 Decline (falling sales)." },
    { id: "bba-cc202-fc-4", unit: "Unit 4", topic: "Pricing Strategies", front: "Compare Price Skimming vs Penetration Pricing.", back: "Skimming launches high to harvest early adopters (electronics). Penetration launches low to quickly win mass market share and deter rivals." },
  ],
  "bba-cc203": [
    { id: "bba-cc203-fc-1", unit: "Unit 1", topic: "Law of Demand", front: "State Price Elasticity of Demand (Ed) and its 5 types.", back: "Ed = (% change in Qd)/(% change in P). Types: Perfectly Elastic (\u221e), Elastic (>1), Unitary (=1), Inelastic (<1), Perfectly Inelastic (0)." },
    { id: "bba-cc203-fc-2", unit: "Unit 2", topic: "Law of Variable Proportions", front: "What happens in Stage II (Diminishing Returns) of Production?", back: "Total Product (TP) rises at a decreasing rate, Marginal Product (MP) falls yet stays positive; rational firms operate ONLY in Stage II." },
    { id: "bba-cc203-fc-3", unit: "Unit 3", topic: "Market Structures", front: "Compare Perfect Competition, Monopolistic, Oligopoly, and Monopoly.", back: "Perfect Comp: infinite firms, identical goods, price taker. Monopolistic: differentiated products. Oligopoly: few giant firms, kinked demand (e.g., Telecom). Monopoly: single seller, high barriers." },
    { id: "bba-cc203-fc-4", unit: "Unit 4", topic: "Inflation", front: "Differentiate Demand-Pull vs Cost-Push Inflation.", back: "Demand-Pull (\"too much money chasing too few goods\" \u2014 excess aggregate demand). Cost-Push triggered by rising input costs (wages, crude oil)." },
  ],
  "bba-cc301": [
    { id: "bba-cc301-fc-1", unit: "Unit 1", topic: "Management vs Financial Acc", front: "Give 3 differences between Financial and Management Accounting.", back: "Financial: historical, mandatory external audit (GAAP), company-wide. Management: forward-looking budgets/decisions, optional internal use, segment/department level." },
    { id: "bba-cc301-fc-2", unit: "Unit 2", topic: "Marginal Costing & BEP", front: "Write the Break-Even Point (BEP) and P/V Ratio formulas.", back: "Contribution = Sales \u2212 Variable Cost. P/V Ratio = (Contribution / Sales) \u00d7 100. BEP (Units) = Fixed Cost / Contribution per unit. BEP (\u20b9) = Fixed Cost / P/V Ratio." },
    { id: "bba-cc301-fc-3", unit: "Unit 3", topic: "Standard Costing", front: "Write Material Cost Variance breakdown.", back: "MCV = Standard Cost \u2212 Actual Cost = MPV (Price Variance) + MUV (Usage Variance)." },
    { id: "bba-cc301-fc-4", unit: "Unit 4", topic: "Budgets & Ratios", front: "Differentiate Liquidity Ratios (Current Ratio vs Quick Ratio).", back: "Current Ratio = Current Assets / Current Liabilities (2:1 ideal). Quick/Acid-Test Ratio = (Current Assets \u2212 Inventory \u2212 Prepaid) / Current Liabilities (1:1 ideal)." },
  ],
  "bba-cc302": [
    { id: "bba-cc302-fc-1", unit: "Unit 1", topic: "Indian Contract Act 1872", front: "List 5 essentials of a Valid Contract (Section 10).", back: "Offer & Acceptance, Intention to create legal relationship, Lawful Consideration, Capacity of Parties (major, sound mind), Free Consent, Lawful Object." },
    { id: "bba-cc302-fc-2", unit: "Unit 2", topic: "Void vs Voidable", front: "Differentiate Void Agreement (Sec 2(g)) vs Voidable Contract (Sec 2(i)).", back: "Void ab initio: zero legal force from inception (e.g., minor\u2019s contract). Voidable: valid until rescinded by the aggrieved party due to coercion, fraud, or undue influence." },
    { id: "bba-cc302-fc-3", unit: "Unit 3", topic: "Sale of Goods Act", front: "Differentiate \"Sale\" vs \"Agreement to Sell\".", back: "Sale passes ownership immediately (risk shifts to buyer). Agreement to Sell transfers ownership at a future time or condition (seller bears loss risk meanwhile)." },
    { id: "bba-cc302-fc-4", unit: "Unit 4", topic: "Company Law", front: "Compare Memorandum of Association (MoA) vs Articles of Association (AoA).", back: "MoA is the Supreme Charter defining external company scope/powers. AoA lays down internal rules & management governance subordinate to MoA." },
  ],
  "bba-cc303": [
    { id: "bba-cc303-fc-1", unit: "Unit 1", topic: "Recruitment vs Selection", front: "Differentiate Recruitment (\"Positive\") and Selection (\"Negative\").", back: "Recruitment actively attracts a wide pool of applicants. Selection screens and rejects unsuitable applicants step-by-step to hire the best fit." },
    { id: "bba-cc303-fc-2", unit: "Unit 2", topic: "Job Description vs Spec", front: "Compare Job Description and Job Specification.", back: "Job Description details the role (duties, title, hours, reporting). Job Specification details human traits required (degree, skills, experience)." },
    { id: "bba-cc303-fc-3", unit: "Unit 3", topic: "Training vs Development", front: "Differentiate Training and Management Development.", back: "Training builds short-term technical skills for the current job (operative staff). Development builds long-term conceptual leadership capacity for future roles." },
    { id: "bba-cc303-fc-4", unit: "Unit 4", topic: "Performance Appraisal", front: "What is 360-Degree Appraisal vs BARS?", back: "360-Degree gathers feedback from bosses, peers, subordinates, self, and clients. BARS anchors ratings to concrete observed workplace behaviours." },
  ],
  "bba-cc403": [
    { id: "bba-cc403-fc-1", unit: "Unit 1", topic: "Finance Goals", front: "Why is Wealth Maximization superior to Profit Maximization?", back: "Profit Maximization ignores timing (TVM), cash-flow risk, and long-term intangibles. Wealth Maximization maximizes NPV and Market Value per Share." },
    { id: "bba-cc403-fc-2", unit: "Unit 2", topic: "Capital Budgeting", front: "Compare NPV, IRR, and Payback Period.", back: "Payback ignores cash flows after cutoff and TVM. NPV discounts all cash flows at WACC (accept if NPV > 0). IRR is the discount rate setting NPV = 0 (accept if IRR > WACC)." },
    { id: "bba-cc403-fc-3", unit: "Unit 3", topic: "Operating vs Financial Leverage", front: "Write DOL and DFL formulas.", back: "DOL = Contribution / EBIT (measures fixed operating cost risk). DFL = EBIT / EBT (measures fixed debt interest risk). DCL = DOL \u00d7 DFL." },
    { id: "bba-cc403-fc-4", unit: "Unit 4", topic: "Working Capital", front: "List key determinants of Working Capital requirement.", back: "Nature of business, Operating/Cash conversion cycle length, Credit policy, Inventory turnover, Growth rate, and Seasonal demand." },
  ],
  "bca-5001t": [
    { id: "bca-5001t-fc-1", unit: "Unit I", topic: "Perceptron & Activation", front: "Why do Neural Networks need non-linear activation functions like ReLU or Sigmoid?", back: "Without non-linear activations, stacking arbitrary linear layers collapses algebraically into a single linear transformation, unable to solve non-linear problems like XOR." },
    { id: "bca-5001t-fc-2", unit: "Unit II", topic: "Backpropagation", front: "Explain Backpropagation and the Vanishing Gradient problem.", back: "Backpropagation computes loss gradients layer-by-layer backward via the Chain Rule. With Sigmoid/Tanh (deriv < 0.25), multiplying small gradients across deep layers shrinks updates near zero (fixed by ReLU & BatchNorm)." },
    { id: "bca-5001t-fc-3", unit: "Unit III", topic: "Optimizers", front: "How does Adam Optimizer improve over standard Gradient Descent?", back: "Adam combines Momentum (first-moment exponentially decaying average of gradients) with RMSProp (adaptive per-parameter second-moment scaling) for faster, stable convergence." },
    { id: "bca-5001t-fc-4", unit: "Unit IV", topic: "Regularization", front: "Compare L2 Weight Decay vs Dropout in Deep Neural Networks.", back: "L2 adds \u03bb||W||\u00b2 penalty to shrink weights smoothly. Dropout randomly zeroes neuron activations with probability p during training, forcing redundant ensemble-like representations." },
  ],
  "bca-5002t": [
    { id: "bca-5002t-fc-1", unit: "Unit I", topic: "Sampling & Quantization", front: "Distinguish Spatial Sampling vs Intensity Quantization.", back: "Sampling digitizes 2D spatial coordinates (M\u00d7N pixels). Quantization discretizes amplitude/gray levels into discrete L=2\u1d4f values (e.g. 256 for 8-bit)." },
    { id: "bca-5002t-fc-2", unit: "Unit II", topic: "Histogram Equalization", front: "What is Histogram Equalization and when is it applied?", back: "A contrast enhancement transform remapping pixel intensities using the Cumulative Distribution Function (CDF) so the output histogram spreads more uniformly across [0, L\u22121]." },
    { id: "bca-5002t-fc-3", unit: "Unit III", topic: "Spatial Filtering", front: "Compare Mean/Gaussian smoothing filters vs Median Filter.", back: "Mean/Gaussian filters blur Gaussian noise linearly but soften edges. Median filter is non-linear and excels at removing Salt-and-Pepper impulse noise while preserving sharp edges." },
    { id: "bca-5002t-fc-4", unit: "Unit IV", topic: "Morphology & Edges", front: "Compare Sobel/Canny Edge Detection vs Dilation/Erosion.", back: "Sobel/Canny detect intensity gradient peaks for boundaries. Dilation expands bright foreground shapes (closes holes); Erosion shrinks boundaries (removes isolated speckles)." },
  ],
  "bca-5003t": [
    { id: "bca-5003t-fc-1", unit: "Unit I", topic: "Stemming vs Lemmatization", front: "Compare Stemming and Lemmatization in NLP preprocessing.", back: "Stemming heuristically strips prefixes/suffixes fast (may yield non-words like \"studi\"). Lemmatization uses vocabulary + morphological analysis (POS) to return valid dictionary roots (\"studies\" \u2192 \"study\")." },
    { id: "bca-5003t-fc-2", unit: "Unit II", topic: "TF-IDF", front: "Write what TF-IDF measures for term t in document d.", back: "TF(t,d) \u00d7 log(N / df(t)). Highlights words frequent in a specific document while down-weighting ubiquitous stopwords appearing across the corpus." },
    { id: "bca-5003t-fc-3", unit: "Unit III", topic: "Word Embeddings", front: "How do Word2Vec (CBOW/Skip-Gram) embeddings outperform One-Hot vectors?", back: "One-hot vectors are huge, sparse, and orthogonal (no similarity). Word2Vec learns dense low-dimensional vectors capturing semantic relationships like king \u2212 man + woman \u2248 queen." },
    { id: "bca-5003t-fc-4", unit: "Unit IV", topic: "Transformers & Attention", front: "What problem does Self-Attention solve compared to RNNs/LSTMs?", back: "RNNs process tokens sequentially (slow training, long-range forgetting). Self-Attention computes pairwise relevance across all tokens in parallel in O(1) sequential path length." },
  ],
  "bca-5004t": [
    { id: "bca-5004t-fc-1", unit: "Unit I", topic: "CRISP-DM", front: "List the 6 phases of CRISP-DM Data Science lifecycle.", back: "Business Understanding \u2192 Data Understanding \u2192 Data Preparation \u2192 Modeling \u2192 Evaluation \u2192 Deployment." },
    { id: "bca-5004t-fc-2", unit: "Unit II", topic: "EDA & Outliers", front: "How does the IQR (1.5\u00d7IQR) rule detect numerical outliers?", back: "Compute Q1, Q3, IQR = Q3 \u2212 Q1. Any point below Q1 \u2212 1.5\u00b7IQR or above Q3 + 1.5\u00b7IQR is flagged as a statistical outlier." },
    { id: "bca-5004t-fc-3", unit: "Unit III", topic: "Hypothesis Testing", front: "How do you interpret a p-value in A/B testing?", back: "p-value is the probability of observing data at least as extreme assuming Null Hypothesis H\u2080 is true. If p < \u03b1 (usually 0.05), reject H\u2080 as statistically significant." },
    { id: "bca-5004t-fc-4", unit: "Unit IV", topic: "Data Leakage", front: "What is Data Leakage and how do you prevent it?", back: "Using test/future target statistics during training (e.g., fitting Scaler before train-test split), yielding unrealistically high CV scores that fail in production. Prevent using strict Pipelines." },
  ],
  "bca-5005t": [
    { id: "bca-5005t-fc-1", unit: "Unit I", topic: "Time Series Components", front: "Name the 4 classical components of a Time Series.", back: "Trend (T \u2014 long-term direction), Seasonality (S \u2014 fixed calendar cycle), Cyclicality (C \u2014 multi-year business waves), and Irregular/Noise (I)." },
    { id: "bca-5005t-fc-2", unit: "Unit II", topic: "Stationarity & ADF", front: "What is Stationarity and how do you test/achieve it?", back: "A stationary series has constant Mean, Variance, and Autocovariance over time. Checked via Augmented Dickey-Fuller (ADF) test; non-stationary series are transformed via Differencing (d)." },
    { id: "bca-5005t-fc-3", unit: "Unit III", topic: "ARIMA(p,d,q)", front: "Explain the p, d, and q parameters in ARIMA(p,d,q).", back: "p = AutoRegressive lags (PACF cutoff), d = Differencing order for stationarity, q = Moving Average error lags (ACF cutoff)." },
    { id: "bca-5005t-fc-4", unit: "Unit IV", topic: "Forecasting Errors", front: "Compare MAE, RMSE, and MAPE for forecast accuracy.", back: "MAE measures average absolute error. RMSE penalizes large spike errors heavily. MAPE expresses error as scale-free percentage." },
  ],
  "bca-5006t": [
    { id: "bca-5006t-fc-1", unit: "Unit I", topic: "SVM & Kernel Trick", front: "What is the Kernel Trick in Support Vector Machines?", back: "Maps non-linearly separable inputs into a higher-dimensional feature space implicitly via dot-product kernels (RBF, Polynomial) without explicitly computing transformed coordinates." },
    { id: "bca-5006t-fc-2", unit: "Unit II", topic: "Decision Trees", front: "Compare Gini Impurity vs Entropy (Information Gain) in Decision Trees.", back: "Both measure node impurity (0 = pure node). Entropy = \u2212\u2211p\u1d62 log\u2082 p\u1d62; Gini = 1 \u2212 \u2211p\u1d62\u00b2 (faster computationally since no log; default in CART/scikit-learn)." },
    { id: "bca-5006t-fc-3", unit: "Unit III", topic: "K-Means & Elbow Method", front: "How does K-Means clustering work and how is K chosen?", back: "Assigns points to nearest of k centroids and updates centroids iteratively until convergence. Optimal k is often chosen using the Elbow plot (WCSS) and Silhouette Score." },
    { id: "bca-5006t-fc-4", unit: "Unit IV", topic: "Cross-Validation", front: "Why use k-Fold Cross-Validation over a single Train-Test Split?", back: "A single split depends heavily on luck of the draw. k-Fold averages metrics across k rotated validation folds, giving a lower-variance generalization estimate." },
  ],
  "bca-5007t": [
    { id: "bca-5007t-fc-1", unit: "Unit I", topic: "Linear Programming", front: "State the 3 components of a Linear Programming Problem (LPP).", back: "1. Decision Variables, 2. Linear Objective Function (Max Z / Min Z), 3. Linear Inequality/Equality Constraints + Non-negativity (x\u1d62 \u2265 0)." },
    { id: "bca-5007t-fc-2", unit: "Unit II", topic: "Simplex & Duality", front: "What is the Primal-Dual theorem insight in Optimization?", back: "Every LP (Primal) has a mirror LP (Dual) whose optimal objective equals the Primal\u2019s optimal objective (Strong Duality), revealing shadow prices of scarce resources." },
    { id: "bca-5007t-fc-3", unit: "Unit III", topic: "Transportation Problem", front: "Compare North-West Corner, Least Cost, and Vogel\u2019s Approximation (VAM).", back: "NWC gives a quick feasible starting solution ignoring cost; Least Cost prioritizes lowest unit cost; VAM uses row/column penalties and almost always yields near-optimal initial solutions." },
    { id: "bca-5007t-fc-4", unit: "Unit IV", topic: "PERT vs CPM", front: "Differentiate PERT and CPM in Network Analysis.", back: "PERT is probabilistic (3 time estimates: Optimistic t\u2092, Most Likely t\u2098, Pessimistic t\u209a) for R&D projects. CPM is deterministic with known activity times and focuses on cost-time crashing." },
  ],
  "bca-6001t": [
    { id: "bca-6001t-fc-1", unit: "Unit I", topic: "Discriminative vs Generative", front: "Differentiate Discriminative and Generative AI models.", back: "Discriminative learns decision boundaries P(y|x) (classification/regression). Generative learns data distribution P(x) or P(x,y) to synthesize new text, images, audio, or code." },
    { id: "bca-6001t-fc-2", unit: "Unit II", topic: "GAN Architecture", front: "Explain the minimax game between Generator and Discriminator in a GAN.", back: "Generator G creates fake samples from latent noise z; Discriminator D distinguishes real vs fake. Adversarial training improves both until D outputs 0.5." },
    { id: "bca-6001t-fc-3", unit: "Unit III", topic: "VAE & Diffusion", front: "How do Diffusion Models synthesize high-fidelity images?", back: "Forward process gradually adds Gaussian noise until pure noise; Reverse denoising UNet iteratively predicts and strips noise conditioned on text prompts." },
    { id: "bca-6001t-fc-4", unit: "Unit IV", topic: "RAG & Prompting", front: "How does Retrieval-Augmented Generation (RAG) reduce LLM hallucinations?", back: "Before generating, RAG embeds the user query, retrieves grounded domain chunks from a Vector DB, and feeds them into the prompt context window." },
  ],
  "bca-6004t": [
    { id: "bca-6004t-fc-1", unit: "Unit I", topic: "5 Vs of Big Data", front: "Name all 5 Vs defining Big Data.", back: "Volume (terabytes/petabytes), Velocity (real-time streaming), Variety (structured/unstructured), Veracity (noise/trust), and Value (actionable insights)." },
    { id: "bca-6004t-fc-2", unit: "Unit II", topic: "HDFS Architecture", front: "Compare NameNode and DataNode roles in Hadoop HDFS.", back: "NameNode is the master holding filesystem metadata, directory tree, and block-to-node maps. DataNodes store actual fixed-size data blocks (e.g. 128 MB) with default 3x replication." },
    { id: "bca-6004t-fc-3", unit: "Unit III", topic: "MapReduce vs Apache Spark", front: "Why is Apache Spark up to 100x faster than Hadoop MapReduce?", back: "MapReduce writes intermediate Shuffle results to slow disk between every stage. Spark executes Directed Acyclic Graphs (DAGs) over RDDs/DataFrames mostly in RAM." },
    { id: "bca-6004t-fc-4", unit: "Unit IV", topic: "NoSQL CAP Theorem", front: "State Brewer\u2019s CAP Theorem for distributed databases.", back: "A distributed store can guarantee at most TWO of three simultaneously during network failure: Consistency, Availability, and Partition Tolerance (since P is unavoidable in networks, systems choose CP or AP)." },
  ],
  "bba-cc401": [
    { id: "bba-cc401-fc-1", unit: "Unit 1", topic: "Bootstrapping", front: "What is Bootstrapping and Seed Capital?", back: "Bootstrapping launches and grows a business using personal savings and operating revenue without external equity dilution. Seed capital funds early prototype and market validation." },
    { id: "bba-cc401-fc-2", unit: "Unit 2", topic: "Feasibility Analysis", front: "Name the 4 pillars of Startup Feasibility Analysis.", back: "Product/Service feasibility, Industry/Target Market feasibility, Organizational feasibility, and Financial feasibility (startup cash & breakeven)." },
    { id: "bba-cc401-fc-3", unit: "Unit 3", topic: "MSME & Startup India", front: "Give two policy benefits under Startup India / DPIIT recognition.", back: "Self-certification under labour/environment laws, 80-IAC 3-year income tax exemption, fast-track patent fee rebates (80%), and easier GeM procurement." },
  ],
  "bba-cc402": [
    { id: "bba-cc402-fc-1", unit: "Unit 1", topic: "Plant Layout Types", front: "Compare Product (Line) Layout vs Process (Functional) Layout.", back: "Product layout arranges machines by assembly sequence (high volume, low variety \u2014 car plant). Process layout groups similar machines together (job shop, hospitals, high customization)." },
    { id: "bba-cc402-fc-2", unit: "Unit 2", topic: "EOQ Model", front: "Write the Economic Order Quantity (EOQ) formula.", back: "EOQ = \u221a(2DS / H), where D = annual demand, S = ordering cost per order, H = holding cost per unit per year. Minimizes total ordering + holding cost." },
    { id: "bba-cc402-fc-3", unit: "Unit 3", topic: "TQM & Six Sigma", front: "Explain DMAIC in Six Sigma Quality Control.", back: "Define, Measure, Analyze, Improve, Control \u2014 targeting \u2264 3.4 defects per million opportunities (DPMO)." },
  ],
  "bba-cc404": [
    { id: "bba-cc404-fc-1", unit: "Unit 1", topic: "Research Design", front: "Compare Exploratory, Descriptive, and Causal Research Designs.", back: "Exploratory clarifies ambiguous problems (qualitative). Descriptive profiles markets/audiences accurately (surveys). Causal establishes cause-effect relationships via controlled experiments." },
    { id: "bba-cc404-fc-2", unit: "Unit 2", topic: "Sampling Methods", front: "Compare Probability vs Non-Probability Sampling.", back: "Probability gives every unit a known non-zero selection chance (Simple Random, Stratified, Cluster \u2014 zero selection bias). Non-probability relies on judgment/access (Convenience, Quota, Snowball)." },
    { id: "bba-cc404-fc-3", unit: "Unit 3", topic: "Validity & Reliability", front: "Differentiate Reliability and Validity of a measurement scale.", back: "Reliability = consistency/repeatability across trials. Validity = measuring what the instrument is genuinely intended to measure (you can be consistently wrong = reliable but invalid)." },
  ],
  "bba-cc501": [
    { id: "bba-cc501-fc-1", unit: "Unit 1", topic: "Porter\u2019s 5 Forces", front: "Name Michael Porter\u2019s Five Competitive Forces.", back: "1. Threat of New Entrants, 2. Bargaining Power of Buyers, 3. Bargaining Power of Suppliers, 4. Threat of Substitutes, 5. Competitive Rivalry among existing firms." },
    { id: "bba-cc501-fc-2", unit: "Unit 2", topic: "BCG Matrix", front: "Name the 4 quadrants of the BCG Growth-Share Matrix.", back: "Stars (High Growth, High Share), Cash Cows (Low Growth, High Share \u2014 fund others), Question Marks (High Growth, Low Share), and Dogs (Low Growth, Low Share)." },
    { id: "bba-cc501-fc-3", unit: "Unit 3", topic: "Generic Strategies", front: "What are Porter\u2019s 3 Generic Competitive Strategies?", back: "Cost Leadership (lowest industry cost), Differentiation (unique premium value), and Focus (narrow niche via cost or differentiation)." },
  ],
  "bba-cc502": [
    { id: "bba-cc502-fc-1", unit: "Unit 1", topic: "Bullwhip Effect", front: "What is the Bullwhip Effect in Supply Chains?", back: "Small consumer demand fluctuations amplify upstream into massive order swings at wholesalers, factories, and raw suppliers due to batching, price promos, and poor info sharing." },
    { id: "bba-cc502-fc-2", unit: "Unit 2", topic: "Push vs Pull Supply Chain", front: "Compare Push (Make-to-Stock) vs Pull (Make-to-Order) systems.", back: "Push produces based on long-term forecasts ahead of demand (high inventory risk). Pull triggers production strictly upon actual customer orders (JIT, Dell model, low inventory)." },
    { id: "bba-cc502-fc-3", unit: "Unit 3", topic: "3PL vs 4PL", front: "Differentiate 3PL and 4PL logistics providers.", back: "3PL (Third-Party Logistics) handles physical transport, warehousing & fulfillment. 4PL acts as an asset-light Lead Integrator managing multiple 3PLs and end-to-end IT supply visibility." },
  ],
  "bba-cc602": [
    { id: "bba-cc602-fc-1", unit: "Unit 1", topic: "5 Heads of Income", front: "List the 5 Heads of Income under India\u2019s Income Tax Act, 1961.", back: "1. Income from Salary, 2. House Property, 3. Profits & Gains of Business/Profession (PGBP), 4. Capital Gains, 5. Income from Other Sources." },
    { id: "bba-cc602-fc-2", unit: "Unit 2", topic: "Direct vs Indirect Tax", front: "Compare Direct Tax (Income Tax) vs Indirect Tax (GST).", back: "Direct tax incidence & burden fall on the same taxpayer (progressive). Indirect tax (GST) burden is shifted forward to the final consumer regardless of income (consumption-based)." },
    { id: "bba-cc602-fc-3", unit: "Unit 3", topic: "CGST, SGST, IGST", front: "When do CGST+SGST vs IGST apply under GST?", back: "Intra-state supply (buyer & seller in same state): CGST (Centre) + SGST (State) split 50-50. Inter-state supply or imports: single IGST collected by Centre and settled to destination state." },
  ],
};

const SYLLABUS_CARDS: Record<string, FlashcardItem[]> = {
  "bca-1005t-nptel": [
    { id: "bca-1005t-nptel-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Weekly assignment MCQs and proctored NPTEL end-term exam.", back: "Exam Answer Structure (English Language for Competitive Exams (Alternative AEC-I)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3005t": [
    { id: "bca-3005t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Compare VLOOKUP, HLOOKUP, and INDEX-MATCH with spreadsheet examples.", back: "Exam Answer Structure (Basics of Data Analytics using Spreadsheet): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3006t": [
    { id: "bca-3006t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain React Virtual DOM, components, props vs state, and AJAX asynchronous calls.", back: "Exam Answer Structure (Web Programming-I (Full-Stack Fundamentals)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3007t": [
    { id: "bca-3007t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Differentiate between List, Tuple, Set, and Dictionary in Python.", back: "Exam Answer Structure (Python Programming): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bca-3007t-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Write a Python program using file handling / Tkinter GUI / Matplotlib bar & line plots.", back: "Exam Answer Structure (Python Programming): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3008a": [
    { id: "bca-3008a-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain the Eight Limbs of Yoga (Ashtanga Yoga) and benefits of Pranayama.", back: "Exam Answer Structure (Yoga and Physical Fitness): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3008b": [
    { id: "bca-3008b-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain knockout vs league tournament fixtures and sports event management steps.", back: "Exam Answer Structure (Sports Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3008c": [
    { id: "bca-3008c-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain the Disaster Management Cycle (Mitigation, Preparedness, Response, Recovery) & NDMA role.", back: "Exam Answer Structure (Disaster Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3008d": [
    { id: "bca-3008d-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "What is the NSS motto and symbol significance? Discuss role of youth in community service.", back: "Exam Answer Structure (National Service Scheme (NSS)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-3008e": [
    { id: "bca-3008e-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain NCC aims, motto, and role of drill in building discipline and teamwork.", back: "Exam Answer Structure (National Cadet Corps (NCC)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-4001t": [
    { id: "bca-4001t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain the 9 building blocks of Business Model Canvas and India\u2019s startup ecosystem.", back: "Exam Answer Structure (Entrepreneurship and Startup Ecosystem): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-4004t": [
    { id: "bca-4004t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain A* search algorithm and prove admissibility.", back: "Exam Answer Structure (Artificial Intelligence): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bca-4004t-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Apply Alpha-Beta pruning on a given Minimax game tree.", back: "Exam Answer Structure (Artificial Intelligence): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bca-4004t-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Compare Forward Chaining and Backward Chaining with Resolution in FOPL.", back: "Exam Answer Structure (Artificial Intelligence): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-4006t": [
    { id: "bca-4006t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss principles of effective data visualization and Power BI dashboard workflow.", back: "Exam Answer Structure (Data Visualization): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-4007t": [
    { id: "bca-4007t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Express.js middleware architecture and MongoDB CRUD operations with Mongoose.", back: "Exam Answer Structure (Web Programming-II (Advanced Full-Stack Development)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-4008t": [
    { id: "bca-4008t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain the 5 phases of Design Thinking and role of Rapid Prototyping.", back: "Exam Answer Structure (Design Thinking and Innovation): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5001t": [
    { id: "bca-5001t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Derive Backpropagation learning rule for a Multi-Layer Perceptron.", back: "Exam Answer Structure (Neural Network): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5002t": [
    { id: "bca-5002t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Perform Histogram Equalization on a given 4\u00d74 grayscale image matrix.", back: "Exam Answer Structure (Digital Image Processing): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5003t": [
    { id: "bca-5003t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain TF-IDF and Word2Vec (CBOW vs Skip-gram) in NLP.", back: "Exam Answer Structure (Natural Language Processing): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5004t": [
    { id: "bca-5004t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain the Data Science lifecycle from problem framing to deployment.", back: "Exam Answer Structure (Introduction to Data Science): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5005t": [
    { id: "bca-5005t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Stationarity, ADF test, and ARIMA(p,d,q) forecasting model.", back: "Exam Answer Structure (Time Series Analysis): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5006t": [
    { id: "bca-5006t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Support Vector Machine (SVM) hyperplane and kernel trick.", back: "Exam Answer Structure (Machine Learning): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5007t": [
    { id: "bca-5007t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve a Linear Programming Problem (LPP) using graphical method.", back: "Exam Answer Structure (Quantitative Techniques): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-5008r": [
    { id: "bca-5008r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Viva: Architecture, tech stack, database schema, and your individual contribution.", back: "Exam Answer Structure (Summer Internship / Capstone Project-I): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6001t": [
    { id: "bca-6001t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Transformer Self-Attention mechanism and compare GAN vs VAE.", back: "Exam Answer Structure (Generative AI): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6002t": [
    { id: "bca-6002t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain CNN architecture (Conv, ReLU, Pooling, FC) and ResNet skip connections.", back: "Exam Answer Structure (Deep Learning for Computer Vision): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6003t": [
    { id: "bca-6003t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain k-Fold Cross Validation and Ridge vs Lasso regularization.", back: "Exam Answer Structure (Predictive Analysis): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6004t": [
    { id: "bca-6004t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain HDFS architecture and MapReduce execution with WordCount example.", back: "Exam Answer Structure (Big Data Analytics): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6005t": [
    { id: "bca-6005t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Univariate, Bivariate, and Multivariate EDA with plots and IQR method.", back: "Exam Answer Structure (Exploratory Data Analysis): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6006r": [
    { id: "bca-6006r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Viva: Problem statement, ER/DFD design, testing strategy, and deployment.", back: "Exam Answer Structure (Major Project (Started in 5th Semester)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-6007p": [
    { id: "bca-6007p-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Practical assessment: GD participation, resume review, and mock interview.", back: "Exam Answer Structure (Soft Skills): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7001t": [
    { id: "bca-7001t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Gradient Descent variants (Batch, Mini-Batch, SGD, Adam) and convergence.", back: "Exam Answer Structure (Optimization of ML): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7002t": [
    { id: "bca-7002t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain SHAP and LIME for post-hoc local model explainability.", back: "Exam Answer Structure (Explainable Artificial Intelligence): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7003t": [
    { id: "bca-7003t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Genetic Algorithm operators (Selection, Crossover, Mutation) with an example.", back: "Exam Answer Structure (Evolutionary Algorithm): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7004t": [
    { id: "bca-7004t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Degree, Closeness, and Betweenness centrality with a graph example.", back: "Exam Answer Structure (Social Network Analysis): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7005r": [
    { id: "bca-7005r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Viva: Industry problem solved, metrics improved, and architecture.", back: "Exam Answer Structure (Summer Internship / Capstone Project-II): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7006t": [
    { id: "bca-7006t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Pandas DataFrame merging, grouping, and missing-data handling methods.", back: "Exam Answer Structure (Python for Data Science): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7007t": [
    { id: "bca-7007t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Compare OLTP and OLAP; design a Star Schema for retail sales analytics.", back: "Exam Answer Structure (Business Intelligence & Analytics): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7008t": [
    { id: "bca-7008t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Find frequent itemsets and association rules using Apriori algorithm.", back: "Exam Answer Structure (Data Mining & Warehousing): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7009t": [
    { id: "bca-7009t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Perform One-Way ANOVA on 3 sample groups and interpret the F-statistic.", back: "Exam Answer Structure (Advanced Statistical Methods for Data Science): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7010r": [
    { id: "bca-7010r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Viva: Data pipeline, feature selection, and business impact.", back: "Exam Answer Structure (Summer Internship / Capstone Project-II): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7011t": [
    { id: "bca-7011t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain workflow of reproducible research analysis and statistical validation.", back: "Exam Answer Structure (Advanced Data Analysis Tools): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7012t": [
    { id: "bca-7012t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain types of research design, probability vs non-probability sampling, and research ethics.", back: "Exam Answer Structure (Research Methodology): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7013t": [
    { id: "bca-7013t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain schema theorem and operators in Genetic Algorithms.", back: "Exam Answer Structure (Evolutionary Algorithm (Research Track)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7014t": [
    { id: "bca-7014t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain MFCC feature extraction steps and CTC loss in Speech Recognition.", back: "Exam Answer Structure (Speech Recognition (Research Track)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7016t": [
    { id: "bca-7016t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss techniques for visualizing high-dimensional research datasets.", back: "Exam Answer Structure (Advanced Data Visualization (Research Track)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-7017r": [
    { id: "bca-7017r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Viva: Research gap, methodology, and experimental findings.", back: "Exam Answer Structure (Summer Internship / Capstone Project-II (Research)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8001t": [
    { id: "bca-8001t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Speech Recognition pipeline from raw waveform to decoded text.", back: "Exam Answer Structure (Speech Recognition): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8002t": [
    { id: "bca-8002t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Differentiate between AR, VR, and Mixed Reality; explain SLAM in AR.", back: "Exam Answer Structure (Augmented Reality & Virtual Reality): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8003t": [
    { id: "bca-8003t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Adversarial Attacks (Evasion & Poisoning) and adversarial training defense.", back: "Exam Answer Structure (Security Aspects of Machine Learning): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8004t": [
    { id: "bca-8004t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain visual encoding channels and best practices for executive dashboards.", back: "Exam Answer Structure (Advanced Data Visualization): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8005t": [
    { id: "bca-8005t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Cloud Data Lakehouse architecture and IaaS/PaaS/SaaS models.", back: "Exam Answer Structure (Cloud Computing for Data Analytics): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8006t": [
    { id: "bca-8006t-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain k-Anonymity, Differential Privacy, and key principles of data protection laws.", back: "Exam Answer Structure (Data Security & Privacy): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8007r": [
    { id: "bca-8007r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Defense: Novelty, experimental validation, limitations, and future work.", back: "Exam Answer Structure (Dissertation (Started in 7th Semester)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bca-8008r": [
    { id: "bca-8008r-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Final Research Defense: Hypothesis, methodology, results, and publication readiness.", back: "Exam Answer Structure (Research Project / Dissertation (Full Semester)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-aec101": [
    { id: "bba-aec101-sc-1", unit: "Communication & Interpersonal", topic: "Communication & Interpersonal", front: "Business Communication-I: Core topics & scope under Communication & Interpersonal?", back: "7 Cs, Verbal/Non-Verbal, Barriers, Virtual meetings, Persuasive letters & Elevator pitch." },
    { id: "bba-aec101-sc-2", unit: "Communication & Interpersonal", topic: "Verbal/Non-Verbal", front: "Business Communication-I (Communication & Interpersonal): Key points & application of Verbal/Non-Verbal?", back: "Syllabus Focus: Verbal/Non-Verbal, Barriers \u2014 review definitions, diagrams/formulas & examples in your Business Communication-I End-Sem Notes PDF." },
    { id: "bba-aec101-sc-3", unit: "Communication & Interpersonal", topic: "Virtual meetings", front: "Business Communication-I (Communication & Interpersonal): Key points & application of Virtual meetings?", back: "Syllabus Focus: Virtual meetings, Persuasive letters & Elevator pitch. \u2014 review definitions, diagrams/formulas & examples in your Business Communication-I End-Sem Notes PDF." },
    { id: "bba-aec101-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain 7 Cs of Effective Business Communication.", back: "Exam Answer Structure (Business Communication-I): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-aec101-sc-5", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss barriers to communication and remedies.", back: "Exam Answer Structure (Business Communication-I): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc102": [
    { id: "bba-cc102-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Prepare Trading, P&L Account and Balance Sheet with adjustments.", back: "Exam Answer Structure (Financial Accounting): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc102-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Compare SLM and WDV Depreciation.", back: "Exam Answer Structure (Financial Accounting): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc103": [
    { id: "bba-cc103-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Compute Karl Pearson correlation and Regression equations.", back: "Exam Answer Structure (Business Statistics and Logic): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc103-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve Laspeyres, Paasche, and Fisher\u2019s Ideal Index.", back: "Exam Answer Structure (Business Statistics and Logic): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-aec102": [
    { id: "bba-aec102-sc-1", unit: "Grammar & Oral Lab", topic: "Grammar & Oral Lab", front: "General English-I: Core topics & scope under Grammar & Oral Lab?", back: "Tenses, Subject-Verb Agreement, Active/Passive, Workplace dialogues & Formal writing." },
    { id: "bba-aec102-sc-2", unit: "Grammar & Oral Lab", topic: "Tenses", front: "General English-I (Grammar & Oral Lab): Key points & application of Tenses?", back: "Syllabus Focus: Tenses, Subject-Verb Agreement \u2014 review definitions, diagrams/formulas & examples in your General English-I End-Sem Notes PDF." },
    { id: "bba-aec102-sc-3", unit: "Grammar & Oral Lab", topic: "Active/Passive", front: "General English-I (Grammar & Oral Lab): Key points & application of Active/Passive?", back: "Syllabus Focus: Active/Passive, Workplace dialogues & Formal writing. \u2014 review definitions, diagrams/formulas & examples in your General English-I End-Sem Notes PDF." },
    { id: "bba-aec102-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Draft a formal business letter and correct grammar errors.", back: "Exam Answer Structure (General English-I): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-mde101": [
    { id: "bba-mde101-sc-1", unit: "IKS in Management", topic: "IKS in Management", front: "Indian Knowledge System (IKS): Core topics & scope under IKS in Management?", back: "Vedic literature, Ancient Indian Education, Kautilya\u2019s Arthashastra & Indian Ethics." },
    { id: "bba-mde101-sc-2", unit: "IKS in Management", topic: "Vedic literature", front: "Indian Knowledge System (IKS) (IKS in Management): Key points & application of Vedic literature?", back: "Syllabus Focus: Vedic literature, Ancient Indian Education \u2014 review definitions, diagrams/formulas & examples in your Indian Knowledge System (IKS) End-Sem Notes PDF." },
    { id: "bba-mde101-sc-3", unit: "IKS in Management", topic: "Kautilya\u2019s Arthashastra", front: "Indian Knowledge System (IKS) (IKS in Management): Key points & application of Kautilya\u2019s Arthashastra?", back: "Syllabus Focus: Kautilya\u2019s Arthashastra & Indian Ethics. \u2014 review definitions, diagrams/formulas & examples in your Indian Knowledge System (IKS) End-Sem Notes PDF." },
    { id: "bba-mde101-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss relevance of Kautilya\u2019s Arthashastra in modern management.", back: "Exam Answer Structure (Indian Knowledge System (IKS)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-vac101": [
    { id: "bba-vac101-sc-1", unit: "Ecology & Business Sustainability", topic: "Ecology & Business Sustainability", front: "Environmental Science and Sustainability: Core topics & scope under Ecology & Business Sustainability?", back: "Ecosystems, Biodiversity conservation, EPA 1986, ESG & SDGs." },
    { id: "bba-vac101-sc-2", unit: "Ecology & Business Sustainability", topic: "Ecosystems", front: "Environmental Science and Sustainability (Ecology & Business Sustainability): Key points & application of Ecosystems?", back: "Syllabus Focus: Ecosystems, Biodiversity conservation \u2014 review definitions, diagrams/formulas & examples in your Environmental Science and Sustainability End-Sem Notes PDF." },
    { id: "bba-vac101-sc-3", unit: "Ecology & Business Sustainability", topic: "EPA 1986", front: "Environmental Science and Sustainability (Ecology & Business Sustainability): Key points & application of EPA 1986?", back: "Syllabus Focus: EPA 1986, ESG & SDGs. \u2014 review definitions, diagrams/formulas & examples in your Environmental Science and Sustainability End-Sem Notes PDF." },
    { id: "bba-vac101-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Sustainable Development Goals (SDGs) and corporate responsibility.", back: "Exam Answer Structure (Environmental Science and Sustainability): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc201": [
    { id: "bba-cc201-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Tuckman\u2019s 5-Stage Group Development model.", back: "Exam Answer Structure (Human Behaviour and Organization): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc201-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss Lewin\u2019s 3-Step Change Model.", back: "Exam Answer Structure (Human Behaviour and Organization): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc202": [
    { id: "bba-cc202-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain STP with an Indian brand example.", back: "Exam Answer Structure (Marketing Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc202-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Product Life Cycle (PLC) and BCG Matrix.", back: "Exam Answer Structure (Marketing Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc203": [
    { id: "bba-cc203-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Price & Output Determination under Perfect Competition and Monopoly.", back: "Exam Answer Structure (Business Economics): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-sec201": [
    { id: "bba-sec201-sc-1", unit: "Cloud, AI, Blockchain & IoT", topic: "Cloud, AI, Blockchain & IoT", front: "Emerging Technologies and Applications: Core topics & scope under Cloud, AI, Blockchain & IoT?", back: "Cloud IaaS/PaaS/SaaS, IoT, Blockchain, Smart Contracts, AR/VR & RPA in business." },
    { id: "bba-sec201-sc-2", unit: "Cloud, AI, Blockchain & IoT", topic: "Cloud IaaS/PaaS/SaaS", front: "Emerging Technologies and Applications (Cloud, AI, Blockchain & IoT): Key points & application of Cloud IaaS/PaaS/SaaS?", back: "Syllabus Focus: Cloud IaaS/PaaS/SaaS, Blockchain \u2014 review definitions, diagrams/formulas & examples in your Emerging Technologies and Applications End-Sem Notes PDF." },
    { id: "bba-sec201-sc-3", unit: "Cloud, AI, Blockchain & IoT", topic: "Smart Contracts", front: "Emerging Technologies and Applications (Cloud, AI, Blockchain & IoT): Key points & application of Smart Contracts?", back: "Syllabus Focus: Smart Contracts, AR/VR & RPA in business. \u2014 review definitions, diagrams/formulas & examples in your Emerging Technologies and Applications End-Sem Notes PDF." },
    { id: "bba-sec201-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Analyze how AI, IoT, and Blockchain transform modern businesses.", back: "Exam Answer Structure (Emerging Technologies and Applications): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-mde201": [
    { id: "bba-mde201-sc-1", unit: "Media & Reasoning", topic: "Media & Reasoning", front: "Media Literacy and Critical Thinking: Core topics & scope under Media & Reasoning?", back: "Media credibility, Fact-checking, Cognitive biases, Logical fallacies." },
    { id: "bba-mde201-sc-2", unit: "Media & Reasoning", topic: "Media credibility", front: "Media Literacy and Critical Thinking (Media & Reasoning): Key points & application of Media credibility?", back: "Syllabus Focus: Media credibility, Fact-checking \u2014 review definitions, diagrams/formulas & examples in your Media Literacy and Critical Thinking End-Sem Notes PDF." },
    { id: "bba-mde201-sc-3", unit: "Media & Reasoning", topic: "Cognitive biases", front: "Media Literacy and Critical Thinking (Media & Reasoning): Key points & application of Cognitive biases?", back: "Syllabus Focus: Cognitive biases, Logical fallacies. \u2014 review definitions, diagrams/formulas & examples in your Media Literacy and Critical Thinking End-Sem Notes PDF." },
    { id: "bba-mde201-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain 4 cognitive biases affecting business decisions.", back: "Exam Answer Structure (Media Literacy and Critical Thinking): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-vac201": [
    { id: "bba-vac201-sc-1", unit: "Constitution & Commerce", topic: "Constitution & Commerce", front: "Indian Constitution: Core topics & scope under Constitution & Commerce?", back: "Article 19(1)(g) Trade Freedom, Articles 301\u2013307, Fiscal Federalism & GST Council." },
    { id: "bba-vac201-sc-2", unit: "Constitution & Commerce", topic: "Article 19(1)(g) Trade Freedom", front: "Indian Constitution (Constitution & Commerce): Key points & application of Article 19(1)(g) Trade Freedom?", back: "Syllabus Focus: Article 19(1)(g) Trade Freedom, Articles 301\u2013307 \u2014 review definitions, diagrams/formulas & examples in your Indian Constitution End-Sem Notes PDF." },
    { id: "bba-vac201-sc-3", unit: "Constitution & Commerce", topic: "Fiscal Federalism", front: "Indian Constitution (Constitution & Commerce): Key points & application of Fiscal Federalism?", back: "Syllabus Focus: Fiscal Federalism & GST Council. \u2014 review definitions, diagrams/formulas & examples in your Indian Constitution End-Sem Notes PDF." },
    { id: "bba-vac201-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Article 19(1)(g) and Fiscal Federalism in India.", back: "Exam Answer Structure (Indian Constitution): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-aec201": [
    { id: "bba-aec201-sc-1", unit: "Corporate Writing & Interviews", topic: "Corporate Writing & Interviews", front: "Business Communication-II: Core topics & scope under Corporate Writing & Interviews?", back: "Circulars, Agenda, Memo, Business Reports, CV/Resume & Interview skills." },
    { id: "bba-aec201-sc-2", unit: "Corporate Writing & Interviews", topic: "Circulars", front: "Business Communication-II (Corporate Writing & Interviews): Key points & application of Circulars?", back: "Syllabus Focus: Circulars, Agenda \u2014 review definitions, diagrams/formulas & examples in your Business Communication-II End-Sem Notes PDF." },
    { id: "bba-aec201-sc-3", unit: "Corporate Writing & Interviews", topic: "Business Reports", front: "Business Communication-II (Corporate Writing & Interviews): Key points & application of Business Reports?", back: "Syllabus Focus: Business Reports, CV/Resume & Interview skills. \u2014 review definitions, diagrams/formulas & examples in your Business Communication-II End-Sem Notes PDF." },
    { id: "bba-aec201-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Draft a Meeting Agenda, Minutes, and a Business Report.", back: "Exam Answer Structure (Business Communication-II): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc301": [
    { id: "bba-cc301-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve Break-Even Point & CVP numerical.", back: "Exam Answer Structure (Management Accounting): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc301-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Standard Costing Material & Labour Variances.", back: "Exam Answer Structure (Management Accounting): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc302": [
    { id: "bba-cc302-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Essentials of a Valid Contract.", back: "Exam Answer Structure (Legal and Ethical Issues in Business): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
    { id: "bba-cc302-sc-2", unit: "High-Yield", topic: "Expected Exam Q", front: "Discuss Consumer Rights under CPA 2019.", back: "Exam Answer Structure (Legal and Ethical Issues in Business): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc303": [
    { id: "bba-cc303-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Selection Process and Performance Appraisal methods.", back: "Exam Answer Structure (Human Resource Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-mge301": [
    { id: "bba-mge301-sc-1", unit: "AYUSH & Holistic Wellness", topic: "AYUSH & Holistic Wellness", front: "Indian Systems of Health and Wellness: Core topics & scope under AYUSH & Holistic Wellness?", back: "AYUSH systems, Tridosha theory, Dinacharya, Yoga & mental wellness." },
    { id: "bba-mge301-sc-2", unit: "AYUSH & Holistic Wellness", topic: "AYUSH systems", front: "Indian Systems of Health and Wellness (AYUSH & Holistic Wellness): Key points & application of AYUSH systems?", back: "Syllabus Focus: AYUSH systems, Tridosha theory \u2014 review definitions, diagrams/formulas & examples in your Indian Systems of Health and Wellness End-Sem Notes PDF." },
    { id: "bba-mge301-sc-3", unit: "AYUSH & Holistic Wellness", topic: "Dinacharya", front: "Indian Systems of Health and Wellness (AYUSH & Holistic Wellness): Key points & application of Dinacharya?", back: "Syllabus Focus: Dinacharya, Yoga & mental wellness. \u2014 review definitions, diagrams/formulas & examples in your Indian Systems of Health and Wellness End-Sem Notes PDF." },
    { id: "bba-mge301-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Tridosha theory and Yoga for workplace stress.", back: "Exam Answer Structure (Indian Systems of Health and Wellness): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-sec301": [
    { id: "bba-sec301-sc-1", unit: "MIS & ERP", topic: "MIS & ERP", front: "Management Information System (MIS): Core topics & scope under MIS & ERP?", back: "TPS, MIS, DSS, ESS, ERP architecture, SDLC & Information Security." },
    { id: "bba-sec301-sc-2", unit: "MIS & ERP", topic: "ERP architecture", front: "Management Information System (MIS) (MIS & ERP): Key points & application of ERP architecture?", back: "Syllabus Focus: ERP architecture, SDLC & Information Security. \u2014 review definitions, diagrams/formulas & examples in your Management Information System (MIS) End-Sem Notes PDF." },
    { id: "bba-sec301-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain TPS, MIS, DSS, and ESS across management levels.", back: "Exam Answer Structure (Management Information System (MIS)): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-vac301": [
    { id: "bba-vac301-sc-1", unit: "Practical Workshop", topic: "Practical Workshop", front: "Yoga / Sports / NCC / NSS / Disaster Management: Core topics & scope under Practical Workshop?", back: "Opt one: Yoga, Sports, NCC, NSS, or Disaster Management (100% Practical / Viva)." },
    { id: "bba-vac301-sc-2", unit: "Practical Workshop", topic: "Opt one: Yoga", front: "Yoga / Sports / NCC / NSS / Disaster Management (Practical Workshop): Key points & application of Opt one: Yoga?", back: "Syllabus Focus: Opt one: Yoga, Sports \u2014 review definitions, diagrams/formulas & examples in your Yoga / Sports / NCC / NSS / Disaster Management End-Sem Notes PDF." },
    { id: "bba-vac301-sc-3", unit: "Practical Workshop", topic: "or Disaster Management (100% Practical / Viv", front: "Yoga / Sports / NCC / NSS / Disaster Management (Practical Workshop): Key points & application of or Disaster Management (100% Practical / Viv?", back: "Syllabus Focus: or Disaster Management (100% Practical / Viva). \u2014 review definitions, diagrams/formulas & examples in your Yoga / Sports / NCC / NSS / Disaster Management End-Sem Notes PDF." },
  ],
  "bba-cc401": [
    { id: "bba-cc401-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain all 9 blocks of Business Model Canvas.", back: "Exam Answer Structure (Entrepreneurship and Startup Ecosystem): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc402": [
    { id: "bba-cc402-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve EOQ numerical and compare TQM vs Six Sigma.", back: "Exam Answer Structure (Operations Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc403": [
    { id: "bba-cc403-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Compute NPV and Payback Period for a capital project.", back: "Exam Answer Structure (Financial Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc404": [
    { id: "bba-cc404-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Compare Probability and Non-Probability sampling methods.", back: "Exam Answer Structure (Business Research Methodology): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-vac401": [
    { id: "bba-vac401-sc-1", unit: "Elective Choice", topic: "Elective Choice", front: "Business Environment & Public Policy / IB / Geo-Politics / Public Health: Core topics & scope under Elective Choice?", back: "Choose one: Business Environment & Public Policy OR International Business OR Geo-Politics OR Public Health." },
    { id: "bba-vac401-sc-2", unit: "Elective Choice", topic: "Choose one: Business Environment", front: "Business Environment & Public Policy / IB / Geo-Politics / Public Health (Elective Choice): Key points & application of Choose one: Business Environment?", back: "Syllabus Focus: Choose one: Business Environment & Public Policy OR International Business OR Geo-Politics OR Public Health. \u2014 review definitions, diagrams/formulas & examples in your Business Environment & Public Policy / IB / Geo-Politics / Public Health End-Sem Notes PDF." },
  ],
  "bba-sec401": [
    { id: "bba-sec401-sc-1", unit: "ERP & Cloud SaaS", topic: "ERP & Cloud SaaS", front: "Enterprise System and Platforms: Core topics & scope under ERP & Cloud SaaS?", back: "ERP modules (Finance, HR, SCM, CRM), Cloud SaaS platforms & workflow automation." },
    { id: "bba-sec401-sc-2", unit: "ERP & Cloud SaaS", topic: "ERP modules (Finance", front: "Enterprise System and Platforms (ERP & Cloud SaaS): Key points & application of ERP modules (Finance?", back: "Syllabus Focus: ERP modules (Finance, Cloud SaaS platforms & workflow automation. \u2014 review definitions, diagrams/formulas & examples in your Enterprise System and Platforms End-Sem Notes PDF." },
    { id: "bba-sec401-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain ERP integration across Finance, HR, and SCM.", back: "Exam Answer Structure (Enterprise System and Platforms): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc501": [
    { id: "bba-cc501-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Porter\u2019s Five Forces with an industry example.", back: "Exam Answer Structure (Strategic Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc502": [
    { id: "bba-cc502-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Bullwhip Effect causes and mitigation.", back: "Exam Answer Structure (Logistics and Supply Chain Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-dse1": [
    { id: "bba-dse1-sc-1", unit: "Specialization Stream", topic: "Specialization Stream", front: "Discipline Specific Elective \u2013 I: Core topics & scope under Specialization Stream?", back: "Opted stream (Finance / Marketing / HR / Business Analytics / IB / SCM) Elective-I." },
    { id: "bba-dse1-sc-2", unit: "Specialization Stream", topic: "Opted stream (Finance / Marketing / HR / Bus", front: "Discipline Specific Elective \u2013 I (Specialization Stream): Key points & application of Opted stream (Finance / Marketing / HR / Bus?", back: "Syllabus Focus: Opted stream (Finance / Marketing / HR / Business Analytics / IB / SCM) Elective-I. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 I End-Sem Notes PDF." },
    { id: "bba-dse1-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Apply core Elective-I frameworks to a business case study.", back: "Exam Answer Structure (Discipline Specific Elective \u2013 I): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-dse2": [
    { id: "bba-dse2-sc-1", unit: "Specialization Stream", topic: "Specialization Stream", front: "Discipline Specific Elective \u2013 II: Core topics & scope under Specialization Stream?", back: "Second Discipline Specific Elective from your chosen BBA specialization." },
    { id: "bba-dse2-sc-2", unit: "Specialization Stream", topic: "Second Discipline Specific Elective from you", front: "Discipline Specific Elective \u2013 II (Specialization Stream): Key points & application of Second Discipline Specific Elective from you?", back: "Syllabus Focus: Second Discipline Specific Elective from your chosen BBA specialization. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 II End-Sem Notes PDF." },
    { id: "bba-dse2-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Analyze a strategic problem using Elective-II models.", back: "Exam Answer Structure (Discipline Specific Elective \u2013 II): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-sec501": [
    { id: "bba-sec501-sc-1", unit: "Summer Internship", topic: "Summer Internship", front: "Internship / Capstone Project: Core topics & scope under Summer Internship?", back: "8-week / 120-hour Summer Internship completed after Sem IV, evaluated in Sem V." },
    { id: "bba-sec501-sc-2", unit: "Summer Internship", topic: "8-week / 120-hour Summer Internship complete", front: "Internship / Capstone Project (Summer Internship): Key points & application of 8-week / 120-hour Summer Internship complete?", back: "Syllabus Focus: 8-week / 120-hour Summer Internship completed after Sem IV, evaluated in Sem V. \u2014 review definitions, diagrams/formulas & examples in your Internship / Capstone Project End-Sem Notes PDF." },
  ],
  "bba-cc601": [
    { id: "bba-cc601-sc-1", unit: "PERT, CPM & EVM", topic: "PERT, CPM & EVM", front: "Project Management: Core topics & scope under PERT, CPM & EVM?", back: "WBS, PERT/CPM network diagrams, Critical Path, Float, Crashing, Earned Value Management." },
    { id: "bba-cc601-sc-2", unit: "PERT, CPM & EVM", topic: "PERT/CPM network diagrams", front: "Project Management (PERT, CPM & EVM): Key points & application of PERT/CPM network diagrams?", back: "Syllabus Focus: PERT/CPM network diagrams, Critical Path \u2014 review definitions, diagrams/formulas & examples in your Project Management End-Sem Notes PDF." },
    { id: "bba-cc601-sc-3", unit: "PERT, CPM & EVM", topic: "Float", front: "Project Management (PERT, CPM & EVM): Key points & application of Float?", back: "Syllabus Focus: Float, Crashing \u2014 review definitions, diagrams/formulas & examples in your Project Management End-Sem Notes PDF." },
    { id: "bba-cc601-sc-4", unit: "PERT, CPM & EVM", topic: "Earned Value Management.", front: "Project Management (PERT, CPM & EVM): Key points & application of Earned Value Management.?", back: "Syllabus Focus: Earned Value Management. \u2014 review definitions, diagrams/formulas & examples in your Project Management End-Sem Notes PDF." },
    { id: "bba-cc601-sc-5", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve CPM network diagram to find Critical Path and Slack.", back: "Exam Answer Structure (Project Management): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-cc602": [
    { id: "bba-cc602-sc-1", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Input Tax Credit (ITC) mechanism under GST.", back: "Exam Answer Structure (Business Taxation): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-dse3": [
    { id: "bba-dse3-sc-1", unit: "Specialization Stream", topic: "Specialization Stream", front: "Discipline Specific Elective \u2013 III: Core topics & scope under Specialization Stream?", back: "Third Discipline Specific Elective in your opted BBA specialization." },
    { id: "bba-dse3-sc-2", unit: "Specialization Stream", topic: "Third Discipline Specific Elective in your o", front: "Discipline Specific Elective \u2013 III (Specialization Stream): Key points & application of Third Discipline Specific Elective in your o?", back: "Syllabus Focus: Third Discipline Specific Elective in your opted BBA specialization. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 III End-Sem Notes PDF." },
    { id: "bba-dse3-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Solve a domain case study using Elective-III tools.", back: "Exam Answer Structure (Discipline Specific Elective \u2013 III): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-dse4": [
    { id: "bba-dse4-sc-1", unit: "Specialization Stream", topic: "Specialization Stream", front: "Discipline Specific Elective \u2013 IV: Core topics & scope under Specialization Stream?", back: "Fourth Discipline Specific Elective in your opted BBA specialization." },
    { id: "bba-dse4-sc-2", unit: "Specialization Stream", topic: "Fourth Discipline Specific Elective in your ", front: "Discipline Specific Elective \u2013 IV (Specialization Stream): Key points & application of Fourth Discipline Specific Elective in your ?", back: "Syllabus Focus: Fourth Discipline Specific Elective in your opted BBA specialization. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 IV End-Sem Notes PDF." },
    { id: "bba-dse4-sc-3", unit: "High-Yield", topic: "Expected Exam Q", front: "Evaluate strategic alternatives in Elective-IV.", back: "Exam Answer Structure (Discipline Specific Elective \u2013 IV): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-sec601": [
    { id: "bba-sec601-sc-1", unit: "Governance & Compliance", topic: "Governance & Compliance", front: "Corporate Governance: Core topics & scope under Governance & Compliance?", back: "Agency vs Stakeholder Theory, Board & Audit Committee, SEBI LODR, Sec 135 CSR." },
    { id: "bba-sec601-sc-2", unit: "Governance & Compliance", topic: "Agency vs Stakeholder Theory", front: "Corporate Governance (Governance & Compliance): Key points & application of Agency vs Stakeholder Theory?", back: "Syllabus Focus: Agency vs Stakeholder Theory, Board & Audit Committee \u2014 review definitions, diagrams/formulas & examples in your Corporate Governance End-Sem Notes PDF." },
    { id: "bba-sec601-sc-3", unit: "Governance & Compliance", topic: "SEBI LODR", front: "Corporate Governance (Governance & Compliance): Key points & application of SEBI LODR?", back: "Syllabus Focus: SEBI LODR, Sec 135 CSR. \u2014 review definitions, diagrams/formulas & examples in your Corporate Governance End-Sem Notes PDF." },
    { id: "bba-sec601-sc-4", unit: "High-Yield", topic: "Expected Exam Q", front: "Explain Agency Theory, Board Structure, and SEBI Governance norms.", back: "Exam Answer Structure (Corporate Governance): Define key terms, draw supporting diagram/table/formula, and summarize the High-Yield principles from your End-Sem Notes & Model Paper PDFs." },
  ],
  "bba-sec602": [
    { id: "bba-sec602-sc-1", unit: "Major Project", topic: "Major Project", front: "Major Project (Sem VI Evaluation): Core topics & scope under Major Project?", back: "Initiated in Sem V, evaluated in Sem VI via empirical report & viva." },
    { id: "bba-sec602-sc-2", unit: "Major Project", topic: "Initiated in Sem V", front: "Major Project (Sem VI Evaluation) (Major Project): Key points & application of Initiated in Sem V?", back: "Syllabus Focus: Initiated in Sem V, evaluated in Sem VI via empirical report & viva. \u2014 review definitions, diagrams/formulas & examples in your Major Project (Sem VI Evaluation) End-Sem Notes PDF." },
  ],
  "bba-oe701": [
    { id: "bba-oe701-sc-1", unit: "Open Elective", topic: "Open Elective", front: "AI for Business / DEI / Digital Ethnography / Online Course: Core topics & scope under Open Elective?", back: "Choose one: AI for Business OR Diversity, Equity & Inclusion OR Digital Ethnography OR Online Course." },
    { id: "bba-oe701-sc-2", unit: "Open Elective", topic: "Choose one: AI for Business OR Diversity", front: "AI for Business / DEI / Digital Ethnography / Online Course (Open Elective): Key points & application of Choose one: AI for Business OR Diversity?", back: "Syllabus Focus: Choose one: AI for Business OR Diversity, Equity & Inclusion OR Digital Ethnography OR Online Course. \u2014 review definitions, diagrams/formulas & examples in your AI for Business / DEI / Digital Ethnography / Online Course End-Sem Notes PDF." },
  ],
  "bba-cc701": [
    { id: "bba-cc701-sc-1", unit: "Leadership & Scaling", topic: "Leadership & Scaling", front: "Entrepreneurial Leadership: Core topics & scope under Leadership & Scaling?", back: "Effectuation, Leading under uncertainty, Founding teams & organizational scaling." },
    { id: "bba-cc701-sc-2", unit: "Leadership & Scaling", topic: "Effectuation", front: "Entrepreneurial Leadership (Leadership & Scaling): Key points & application of Effectuation?", back: "Syllabus Focus: Effectuation, Leading under uncertainty \u2014 review definitions, diagrams/formulas & examples in your Entrepreneurial Leadership End-Sem Notes PDF." },
    { id: "bba-cc701-sc-3", unit: "Leadership & Scaling", topic: "Founding teams", front: "Entrepreneurial Leadership (Leadership & Scaling): Key points & application of Founding teams?", back: "Syllabus Focus: Founding teams & organizational scaling. \u2014 review definitions, diagrams/formulas & examples in your Entrepreneurial Leadership End-Sem Notes PDF." },
  ],
  "bba-dse5": [
    { id: "bba-dse5-sc-1", unit: "Honours Elective V", topic: "Honours Elective V", front: "Discipline Specific Elective \u2013 V: Core topics & scope under Honours Elective V?", back: "Advanced 4th Year specialization elective." },
    { id: "bba-dse5-sc-2", unit: "Honours Elective V", topic: "Advanced 4th Year specialization elective.", front: "Discipline Specific Elective \u2013 V (Honours Elective V): Key points & application of Advanced 4th Year specialization elective.?", back: "Syllabus Focus: Advanced 4th Year specialization elective. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 V End-Sem Notes PDF." },
  ],
  "bba-dse6": [
    { id: "bba-dse6-sc-1", unit: "Honours Elective VI", topic: "Honours Elective VI", front: "Discipline Specific Elective \u2013 VI: Core topics & scope under Honours Elective VI?", back: "Advanced 4th Year specialization elective." },
    { id: "bba-dse6-sc-2", unit: "Honours Elective VI", topic: "Advanced 4th Year specialization elective.", front: "Discipline Specific Elective \u2013 VI (Honours Elective VI): Key points & application of Advanced 4th Year specialization elective.?", back: "Syllabus Focus: Advanced 4th Year specialization elective. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 VI End-Sem Notes PDF." },
  ],
  "bba-sec701": [
    { id: "bba-sec701-sc-1", unit: "Honours Internship-II", topic: "Honours Internship-II", front: "Summer Internship-II: Core topics & scope under Honours Internship-II?", back: "8-week / 120-hour internship after Sem VI, evaluated in Sem VII." },
    { id: "bba-sec701-sc-2", unit: "Honours Internship-II", topic: "8-week / 120-hour internship after Sem VI", front: "Summer Internship-II (Honours Internship-II): Key points & application of 8-week / 120-hour internship after Sem VI?", back: "Syllabus Focus: 8-week / 120-hour internship after Sem VI, evaluated in Sem VII. \u2014 review definitions, diagrams/formulas & examples in your Summer Internship-II End-Sem Notes PDF." },
  ],
  "bba-r701": [
    { id: "bba-r701-sc-1", unit: "Multivariate Tools", topic: "Multivariate Tools", front: "Advanced Data Analysis Tools: Core topics & scope under Multivariate Tools?", back: "SPSS/R/Python for Factor Analysis, Regression, ANOVA, MANOVA & SEM." },
    { id: "bba-r701-sc-2", unit: "Multivariate Tools", topic: "SPSS/R/Python for Factor Analysis", front: "Advanced Data Analysis Tools (Multivariate Tools): Key points & application of SPSS/R/Python for Factor Analysis?", back: "Syllabus Focus: SPSS/R/Python for Factor Analysis, Regression \u2014 review definitions, diagrams/formulas & examples in your Advanced Data Analysis Tools End-Sem Notes PDF." },
    { id: "bba-r701-sc-3", unit: "Multivariate Tools", topic: "ANOVA", front: "Advanced Data Analysis Tools (Multivariate Tools): Key points & application of ANOVA?", back: "Syllabus Focus: ANOVA, MANOVA & SEM. \u2014 review definitions, diagrams/formulas & examples in your Advanced Data Analysis Tools End-Sem Notes PDF." },
  ],
  "bba-r702": [
    { id: "bba-r702-sc-1", unit: "Research Design & Publishing", topic: "Research Design & Publishing", front: "Advanced Research Methodology: Core topics & scope under Research Design & Publishing?", back: "Mixed-methods research, PRISMA literature synthesis, Validity, Journal ethics." },
    { id: "bba-r702-sc-2", unit: "Research Design & Publishing", topic: "Mixed-methods research", front: "Advanced Research Methodology (Research Design & Publishing): Key points & application of Mixed-methods research?", back: "Syllabus Focus: Mixed-methods research, PRISMA literature synthesis \u2014 review definitions, diagrams/formulas & examples in your Advanced Research Methodology End-Sem Notes PDF." },
    { id: "bba-r702-sc-3", unit: "Research Design & Publishing", topic: "Validity", front: "Advanced Research Methodology (Research Design & Publishing): Key points & application of Validity?", back: "Syllabus Focus: Validity, Journal ethics. \u2014 review definitions, diagrams/formulas & examples in your Advanced Research Methodology End-Sem Notes PDF." },
  ],
  "bba-r703": [
    { id: "bba-r703-sc-1", unit: "Research Internship", topic: "Research Internship", front: "Research Internship Report and Viva-Voce: Core topics & scope under Research Internship?", back: "Research internship report and oral viva-voce." },
    { id: "bba-r703-sc-2", unit: "Research Internship", topic: "Research internship report and oral viva-voc", front: "Research Internship Report and Viva-Voce (Research Internship): Key points & application of Research internship report and oral viva-voc?", back: "Syllabus Focus: Research internship report and oral viva-voce. \u2014 review definitions, diagrams/formulas & examples in your Research Internship Report and Viva-Voce End-Sem Notes PDF." },
  ],
  "bba-dse7": [
    { id: "bba-dse7-sc-1", unit: "Honours Elective VII", topic: "Honours Elective VII", front: "Discipline Specific Elective \u2013 VII: Core topics & scope under Honours Elective VII?", back: "Final semester specialization elective." },
    { id: "bba-dse7-sc-2", unit: "Honours Elective VII", topic: "Final semester specialization elective.", front: "Discipline Specific Elective \u2013 VII (Honours Elective VII): Key points & application of Final semester specialization elective.?", back: "Syllabus Focus: Final semester specialization elective. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 VII End-Sem Notes PDF." },
  ],
  "bba-dse8": [
    { id: "bba-dse8-sc-1", unit: "Honours Elective VIII", topic: "Honours Elective VIII", front: "Discipline Specific Elective \u2013 VIII: Core topics & scope under Honours Elective VIII?", back: "Final semester specialization elective." },
    { id: "bba-dse8-sc-2", unit: "Honours Elective VIII", topic: "Final semester specialization elective.", front: "Discipline Specific Elective \u2013 VIII (Honours Elective VIII): Key points & application of Final semester specialization elective.?", back: "Syllabus Focus: Final semester specialization elective. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 VIII End-Sem Notes PDF." },
  ],
  "bba-dse9": [
    { id: "bba-dse9-sc-1", unit: "Honours Elective IX", topic: "Honours Elective IX", front: "Discipline Specific Elective \u2013 IX: Core topics & scope under Honours Elective IX?", back: "Final semester specialization elective." },
    { id: "bba-dse9-sc-2", unit: "Honours Elective IX", topic: "Final semester specialization elective.", front: "Discipline Specific Elective \u2013 IX (Honours Elective IX): Key points & application of Final semester specialization elective.?", back: "Syllabus Focus: Final semester specialization elective. \u2014 review definitions, diagrams/formulas & examples in your Discipline Specific Elective \u2013 IX End-Sem Notes PDF." },
  ],
  "bba-sec801": [
    { id: "bba-sec801-sc-1", unit: "Honours Dissertation", topic: "Honours Dissertation", front: "Dissertation Work (Honours): Core topics & scope under Honours Dissertation?", back: "8-Credit Dissertation started in Sem VII, defended in Sem VIII." },
    { id: "bba-sec801-sc-2", unit: "Honours Dissertation", topic: "8-Credit Dissertation started in Sem VII", front: "Dissertation Work (Honours) (Honours Dissertation): Key points & application of 8-Credit Dissertation started in Sem VII?", back: "Syllabus Focus: 8-Credit Dissertation started in Sem VII, defended in Sem VIII. \u2014 review definitions, diagrams/formulas & examples in your Dissertation Work (Honours) End-Sem Notes PDF." },
  ],
  "bba-r801": [
    { id: "bba-r801-sc-1", unit: "Research Dissertation", topic: "Research Dissertation", front: "Dissertation (Research Track): Core topics & scope under Research Dissertation?", back: "Full-semester 20-Credit Research Dissertation." },
    { id: "bba-r801-sc-2", unit: "Research Dissertation", topic: "Full-semester 20-Credit Research Dissertatio", front: "Dissertation (Research Track) (Research Dissertation): Key points & application of Full-semester 20-Credit Research Dissertatio?", back: "Syllabus Focus: Full-semester 20-Credit Research Dissertation. \u2014 review definitions, diagrams/formulas & examples in your Dissertation (Research Track) End-Sem Notes PDF." },
  ],
};

export function getSubjectFlashcards(subject: SubjectItem): FlashcardItem[] {
  const s1 = SEM1_FLASHCARDS[subject.id] ?? [];
  const custom = EXTRA_FLASHCARDS[subject.id] ?? [];
  const extra = SYLLABUS_CARDS[subject.id] ?? [];
  if (subject.id === 'bca-1005t-nptel') {
    return [...(SEM1_FLASHCARDS['bca-1005t'] ?? [])];
  }
  if (subject.id === 'bba-vac101') {
    return [...(SEM1_FLASHCARDS['bca-1006t'] ?? [])];
  }
  const combined = [...s1, ...custom, ...extra];
  if (combined.length === 0) return [];
  const seen = new Set<string>();
  return combined.filter((c) => {
    if (seen.has(c.id)) return false;
    seen.add(c.id);
    return true;
  });
}

export function countAllFlashcards(subjects: SubjectItem[]): number {
  return subjects.reduce((acc, s) => acc + getSubjectFlashcards(s).length, 0);
}
