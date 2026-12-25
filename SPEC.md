# Revision app: specification

Status: DRAFT. No code gets written until the owner approves this file.

## 1. Interview answers

| Item | Answer |
|---|---|
| Maths | Pearson Edexcel A-level, 9MA0 |
| Further Maths | Pearson Edexcel A-level, 9FM0, with Further Mechanics 1 and Decision Mathematics 1 |
| Computer Science | AQA A-level, 7517, programming in C# |
| Exams | Summer 2027 |
| Target | A or A* in each subject |
| Course progress | Some topics not taught yet |
| Weak in Maths | Statistics, Mechanics |
| Weak in Further Maths | Every area: complex numbers, matrices and proof; vectors, calculus and polar; Further Mechanics; Decision |
| Weak in Computer Science | Every area: programming and algorithms; theory of computation; data and hardware; networks, databases and theory |
| Main device | Samsung Galaxy tablet with stylus, using the Goodnotes app for handwriting. Phone and laptop must work too |
| Calculator | Casio graphical, fx-CG50 or fx-CG100 |
| Hosting | GitHub Pages |

## 2. Design decisions

- **Static web app, installable, offline.** No server, login or running cost. It is served once from GitHub Pages, then installed to the tablet's home screen from Chrome.
- **Progress lives on the device**, with backup export and import. Clearing browser data or losing the tablet would lose it, so the app asks the browser for persistent storage and reminds you to back up. Devices don't sync by themselves: moving progress between them uses export and import.
- **Public repository.** GitHub's free plan needs this for Pages. No progress data or personal details go into it.
- **"Not taught yet" switch** on each topic. Switched-off topics stay out of sessions, mocks and the weak-topic list.
- **Difficulty mix** leans towards Standard and Exam-style, with A* challenge added once a topic's Exam-style accuracy is good.
- **Handwriting, two ways.** (1) A stylus working area beside each question. (2) "Save as PDF" for any question, session or mock, laid out with writing space, to open in Goodnotes. The layout also works in split screen next to Goodnotes. Handwriting is for self-marking: it isn't read or marked automatically, and the app can't see what you write in Goodnotes. Opening these PDFs in Goodnotes has to be tried on your tablet in stage 1.
- **C# tasks** can't be compiled on an offline tablet without a very large download. You write the code, then compare it with a tested solution and a mark scheme. Every solution is compiled and run in the test suite.
- **Reports** from "Report this question" are saved on the device with the question's type and seed, and go into the export file so the exact question can be rebuilt and fixed.

## 3. How questions are counted

Two figures are reported, both produced by a script:

- **Question types**: different tasks needing a different method or structure.
- **Distinct questions**: type x structural variant x context, each with its own wording and solution path.

Changing only the numbers adds to neither figure. Target: 5,000+ distinct questions.

## 4. Fields on every question

Topic, spec reference, level, marks, suggested time, calculator or not, three hints, worked solution, mark scheme with method marks, common mistake, and a diagram or graph where useful.

Levels: Foundation, Standard, Exam-style, A* challenge. Harder means more steps or mixed topics, not uglier numbers.

## 5. Checking rules

- Every maths answer is confirmed by a second, independent method. A question that fails is never shown.
- Every generator is run with 200 seeds, checking for wrong answers, impossible values and ugly numbers.
- Every C# solution is compiled and run against tests.
- Theory questions show "unreviewed" until the owner approves them.

## 6. Papers

| Paper | Time | Marks | Content |
|---|---|---|---|
| 9MA0/01 and 9MA0/02 | 2 h each | 100 each | Any Pure topic |
| 9MA0/03 | 2 h | 100 | Statistics 50, Mechanics 50 (split taken from Pearson's past papers) |
| 9FM0/01 and 9FM0/02 | 1 h 30 each | 75 each | Any Core Pure topic |
| 9FM0/3C | 1 h 30 | 75 | Further Mechanics 1 |
| 9FM0/3D | 1 h 30 | 75 | Decision Mathematics 1 (entered as 4C or 4D if it is the second option) |
| 7517/1 | 2 h 30, on screen | 100 | 4.1 to 4.4, plus skills from 4.13 |
| 7517/2 | 2 h 30, written | 100 | 4.5 to 4.12 |

- All questions are compulsory. Calculators are allowed in every Maths and Further Maths paper, so a "non-calculator" label in the app means "practise this by hand", not a real exam rule.
- The June 2023 CS Paper 1 had four sections, with suggested times of 40, 20, 20 and 70 minutes. Mocks will follow that shape.
- CS Paper 1 is based on a Skeleton Program that AQA releases before the exam. Mocks will use original skeleton programs. The real 2027 one should be practised as well.
- Statistics questions can assume familiarity with Pearson's large data set. That needs reading before the statistics data topics are built.
- The CS project (NEA) is coursework, so it is not in the app.

## 7. Build order

**Stage 1: the whole app with one topic per subject**

| Subject | Topic | Why this one |
|---|---|---|
| Maths | 8.6 Friction, using 8.2 inclined planes | Weak area; tests force diagrams, rounding and g = 9.8 |
| Further Maths | Core Pure 2.7 Loci and regions | Weak area; tests graphs and marking equivalent equations |
| Computer Science | 4.5.4 Binary number system (all nine points) | Weak area; tests generators, theory questions and C# tasks together |

Then stop for feedback.

**Stage 2 onwards: small batches, weakest first.** Rotate between Mechanics, Statistics, Core Pure, FM1, D1 and Computer Science. Maths Pure comes last, except where a weak topic depends on it.

321 spec points and a 5,000 target means about 16 distinct questions per point on average. Large topics get more, and one-line definitions get fewer.

## 8. Sources

| Spec | Issue used | Check |
|---|---|---|
| [9MA0](https://qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/a-level-l3-mathematics-specification-issue4.pdf) | Issue 4, February 2020 | Linked from Pearson's live subject page, December 2026 |
| [9FM0](https://qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/a-level-l3-further-mathematics-specification.pdf) | Issue 4 | Linked from Pearson's live subject page, December 2026 |
| [7517](https://filestore.aqa.org.uk/resources/computing/specifications/AQA-7516-7517-SP-2015.PDF) | Version 1.6, 31 July 2023 | Identical file to the one on AQA's live subject page, which lists the next exam as June 2027 |

## 9. Topic checklist

321 points: Maths 89 (Pure 62, Statistics 14, Mechanics 13), Further Maths 81 (Core Pure 54, FM1 9, D1 18), Computer Science 151. References are the official ones and were compared with the PDFs by script. Wording is shortened. Tick a point when its questions are built and pass every check.

### 9MA0 Maths

#### Pure (Papers 1 and 2)

**1 Proof**

- [ ] 1.1 Proof by deduction, exhaustion, counter-example and contradiction

**2 Algebra and functions**

- [ ] 2.1 Laws of indices, rational exponents
- [ ] 2.2 Surds and rationalising denominators
- [ ] 2.3 Quadratics: graphs, discriminant, completing the square, quadratics in a function of x
- [ ] 2.4 Simultaneous equations, linear and quadratic
- [ ] 2.5 Linear and quadratic inequalities, set notation, shaded regions
- [ ] 2.6 Polynomials, factor theorem, algebraic division, rational expressions
- [ ] 2.7 Curve sketching, modulus of a linear function, reciprocal graphs, proportion
- [ ] 2.8 Composite and inverse functions, domain and range
- [ ] 2.9 Graph transformations and combinations of them
- [ ] 2.10 Partial fractions
- [ ] 2.11 Functions in modelling, limitations and refinements

**3 Coordinate geometry**

- [ ] 3.1 Straight lines, parallel and perpendicular, linear models
- [ ] 3.2 Circles, tangents, chords, circumcircles
- [ ] 3.3 Parametric equations and Cartesian conversion
- [ ] 3.4 Parametric equations in modelling

**4 Sequences and series**

- [ ] 4.1 Binomial expansion, positive integer and rational n, range of validity
- [ ] 4.2 Sequences by formula or recurrence; increasing, decreasing, periodic
- [ ] 4.3 Sigma notation
- [ ] 4.4 Arithmetic sequences and series, with proof of the sum
- [ ] 4.5 Geometric sequences and series, sum to infinity, with proof of the sum
- [ ] 4.6 Modelling with sequences and series

**5 Trigonometry**

- [ ] 5.1 Sine and cosine rules, area of a triangle, radians, arcs and sectors
- [ ] 5.2 Small angle approximations
- [ ] 5.3 Trig graphs, symmetry, period, exact values
- [ ] 5.4 Sec, cosec, cot; arcsin, arccos, arctan
- [ ] 5.5 Tan and Pythagorean identities
- [ ] 5.6 Compound and double angles, R cos and R sin form
- [ ] 5.7 Solving trig equations in an interval
- [ ] 5.8 Proving trig identities
- [ ] 5.9 Trig in context

**6 Exponentials and logarithms**

- [ ] 6.1 Graphs of a^x and e^x
- [ ] 6.2 Gradient of e^(kx) and why exponential models suit
- [ ] 6.3 Logs as inverses, ln x, equations with e and ln
- [ ] 6.4 Laws of logarithms
- [ ] 6.5 Solving a^x = b
- [ ] 6.6 Log graphs to estimate parameters
- [ ] 6.7 Exponential growth and decay models

**7 Differentiation**

- [ ] 7.1 Derivative as gradient and limit, first principles, second derivative, convex and concave, inflection
- [ ] 7.2 Differentiating powers, exponentials, trig and ln
- [ ] 7.3 Tangents, normals, stationary points, optimisation, increasing and decreasing
- [ ] 7.4 Product, quotient and chain rules, connected rates, inverse functions
- [ ] 7.5 Implicit and parametric differentiation
- [ ] 7.6 Forming differential equations

**8 Integration**

- [ ] 8.1 Fundamental Theorem of Calculus
- [ ] 8.2 Integrating standard functions, using trig identities
- [ ] 8.3 Definite integrals, area under and between curves, parametric areas
- [ ] 8.4 Integration as the limit of a sum
- [ ] 8.5 Substitution and integration by parts
- [ ] 8.6 Integration using partial fractions
- [ ] 8.7 Separable differential equations
- [ ] 8.8 Interpreting solutions of differential equations

**9 Numerical methods**

- [ ] 9.1 Locating roots by sign change, and how it fails
- [ ] 9.2 Iteration, cobweb and staircase diagrams
- [ ] 9.3 Newton-Raphson and other recurrences, and how they fail
- [ ] 9.4 Trapezium rule, over- and under-estimates
- [ ] 9.5 Numerical methods in context

**10 Vectors**

- [ ] 10.1 Vectors in 2D and 3D
- [ ] 10.2 Magnitude, direction, unit vectors
- [ ] 10.3 Vector addition and scalar multiples
- [ ] 10.4 Position vectors and distance between points
- [ ] 10.5 Vector problems in geometry and context

#### Statistics (Paper 3, Section A) - WEAK

**1 Statistical sampling**

- [ ] 1.1 Populations, censuses and samples; five sampling methods and critique

**2 Data presentation and interpretation**

- [ ] 2.1 Histograms, box plots, cumulative frequency, frequency polygons
- [ ] 2.2 Scatter diagrams, regression lines, log-linear change of variable, correlation
- [ ] 2.3 Averages, spread, standard deviation, coding, interpolation
- [ ] 2.4 Outliers, cleaning data, choosing presentations

**3 Probability**

- [ ] 3.1 Mutually exclusive and independent events
- [ ] 3.2 Conditional probability, trees, Venn diagrams, two-way tables
- [ ] 3.3 Modelling with probability and critiquing assumptions

**4 Statistical distributions**

- [ ] 4.1 Discrete distributions, discrete uniform, binomial
- [ ] 4.2 Normal distribution, finding mean and s.d., approximating the binomial with continuity correction
- [ ] 4.3 Choosing a suitable distribution

**5 Hypothesis testing**

- [ ] 5.1 Language of testing, critical regions, p-values, testing correlation
- [ ] 5.2 Testing a binomial proportion
- [ ] 5.3 Testing the mean of a normal distribution

#### Mechanics (Paper 3, Section B) - WEAK

**6 Quantities and units**

- [ ] 6.1 SI and derived units, conversions

**7 Kinematics**

- [ ] 7.1 Language of kinematics
- [ ] 7.2 Displacement-time and velocity-time graphs
- [ ] 7.3 Constant acceleration, 1D and 2D vectors
- [ ] 7.4 Calculus in kinematics, 1D and 2D vectors
- [ ] 7.5 Projectiles, including deriving formulae

**8 Forces and Newton's laws**

- [ ] 8.1 Forces and Newton's first law
- [ ] 8.2 Newton's second law, resolving, inclined planes
- [ ] 8.3 Weight, gravity and vertical motion
- [ ] 8.4 Newton's third law, pulleys, connected particles, equilibrium
- [ ] 8.5 Resultant forces and motion in a plane
- [ ] 8.6 Friction, limiting friction, rough surfaces

**9 Moments**

- [ ] 9.1 Moments and equilibrium of rigid bodies, including ladders

### 9FM0 Further Maths

#### Core Pure (Papers 1 and 2) - WEAK

**1 Proof**

- [ ] 1.1 Proof by induction: series, divisibility, matrix powers

**2 Complex numbers**

- [ ] 2.1 Quadratics, cubics and quartics with real coefficients
- [ ] 2.2 Arithmetic of complex numbers
- [ ] 2.3 Conjugates and conjugate pairs of roots
- [ ] 2.4 Argand diagrams
- [ ] 2.5 Modulus-argument form
- [ ] 2.6 Multiplying and dividing in modulus-argument form
- [ ] 2.7 Loci and regions
- [ ] 2.8 De Moivre's theorem, multiple angles, sums of series
- [ ] 2.9 Exponential form
- [ ] 2.10 nth roots of a complex number
- [ ] 2.11 Roots of unity in geometry

**3 Matrices**

- [ ] 3.1 Matrix arithmetic
- [ ] 3.2 Zero and identity matrices
- [ ] 3.3 Transformations in 2D and 3D, successive transformations
- [ ] 3.4 Invariant points and lines
- [ ] 3.5 Determinants as scale factors, orientation
- [ ] 3.6 Singular matrices and inverses, 2x2 and 3x3
- [ ] 3.7 Solving three simultaneous equations with an inverse
- [ ] 3.8 Geometry of three planes

**4 Further algebra and functions**

- [ ] 4.1 Roots and coefficients up to quartics
- [ ] 4.2 Equations with linearly transformed roots
- [ ] 4.3 Sums of integers, squares and cubes
- [ ] 4.4 Method of differences
- [ ] 4.5 Maclaurin series with general term
- [ ] 4.6 Standard Maclaurin series and validity

**5 Further calculus**

- [ ] 5.1 Volumes of revolution, Cartesian and parametric
- [ ] 5.2 Improper integrals
- [ ] 5.3 Mean value of a function
- [ ] 5.4 Partial fractions with quadratic factors ax^2 + c
- [ ] 5.5 Differentiating inverse trig functions
- [ ] 5.6 Integrals leading to arcsin and arctan, trig substitution

**6 Further vectors**

- [ ] 6.1 Lines in 3D, intersecting, parallel and skew
- [ ] 6.2 Planes in vector and Cartesian form
- [ ] 6.3 Scalar product, r.n = k, angles between lines and planes
- [ ] 6.4 Perpendicularity
- [ ] 6.5 Line-plane intersection and perpendicular distances

**7 Polar coordinates**

- [ ] 7.1 Polar and Cartesian conversion
- [ ] 7.2 Sketching polar curves
- [ ] 7.3 Areas and tangents for polar curves

**8 Hyperbolic functions**

- [ ] 8.1 Definitions, graphs, domains, ranges
- [ ] 8.2 Differentiating and integrating hyperbolics
- [ ] 8.3 Inverse hyperbolic functions
- [ ] 8.4 Logarithmic forms, derived and used
- [ ] 8.5 Integrals leading to arsinh and arcosh

**9 Differential equations**

- [ ] 9.1 Integrating factor
- [ ] 9.2 General and particular solutions, families of curves
- [ ] 9.3 Modelling with differential equations
- [ ] 9.4 Second order homogeneous, auxiliary equation
- [ ] 9.5 Second order non-homogeneous, particular integrals
- [ ] 9.6 Discriminant cases of the auxiliary equation
- [ ] 9.7 Simple harmonic motion
- [ ] 9.8 Damped and forced oscillations
- [ ] 9.9 Coupled first order equations

#### Further Mechanics 1 (Paper 3C) - WEAK

**1 Momentum and impulse**

- [ ] 1.1 Impulse-momentum principle, conservation of momentum
- [ ] 1.2 Momentum and impulse as vectors

**2 Work, energy and power**

- [ ] 2.1 Work-energy principle, conservation of energy, power, variable resistance

**3 Elastic strings and springs**

- [ ] 3.1 Hooke's law
- [ ] 3.2 Elastic potential energy with the work-energy principle

**4 Elastic collisions in one dimension**

- [ ] 4.1 Newton's law of restitution, kinetic energy lost
- [ ] 4.2 Successive impacts, sphere and wall

**5 Elastic collisions in two dimensions**

- [ ] 5.1 Oblique impacts, spheres and a fixed surface
- [ ] 5.2 Successive oblique impacts with planes

#### Decision Mathematics 1 (Paper 3D) - WEAK

**1 Algorithms and graph theory**

- [ ] 1.1 Running algorithms from flow charts or text, order of an algorithm
- [ ] 1.2 Bin packing, bubble sort, quick sort (middle pivot)
- [ ] 1.3 Eulerian and semi-Eulerian graphs; complete, planar, isomorphic
- [ ] 1.4 Planarity algorithm, Hamiltonian cycles

**2 Algorithms on graphs**

- [ ] 2.1 Prim's (including matrix form) and Kruskal's algorithms
- [ ] 2.2 Dijkstra's and Floyd's algorithms

**3 Algorithms on graphs II**

- [ ] 3.1 Route inspection, up to four odd nodes
- [ ] 3.2 Travelling salesman: bounds, nearest neighbour, short cuts

**4 Critical path analysis**

- [ ] 4.1 Activity networks from precedence tables, dummies
- [ ] 4.2 Precedence tables from networks
- [ ] 4.3 Early and late times, critical activities, lower bound for workers
- [ ] 4.4 Total float and Gantt charts
- [ ] 4.5 Resource histograms and levelling
- [ ] 4.6 Scheduling with fewest workers

**5 Linear programming**

- [ ] 5.1 Formulation; slack, surplus and artificial variables
- [ ] 5.2 Graphical solution, objective line, vertex method, integer solutions
- [ ] 5.3 Simplex algorithm
- [ ] 5.4 Two-stage simplex and big-M

### 7517 Computer Science

#### Paper 1 content (4.1 to 4.4, with skills from 4.13) - WEAK

**4.1 Fundamentals of programming**

- [ ] 4.1.1.1 Data types, including user-defined
- [ ] 4.1.1.2 Programming concepts: sequence, selection, iteration
- [ ] 4.1.1.3 Arithmetic operations
- [ ] 4.1.1.4 Relational operations
- [ ] 4.1.1.5 Boolean operations
- [ ] 4.1.1.6 Constants and variables
- [ ] 4.1.1.7 String handling and conversions
- [ ] 4.1.1.8 Random numbers
- [ ] 4.1.1.9 Exception handling
- [ ] 4.1.1.10 Subroutines
- [ ] 4.1.1.11 Parameters
- [ ] 4.1.1.12 Returning values
- [ ] 4.1.1.13 Local variables
- [ ] 4.1.1.14 Global variables
- [ ] 4.1.1.15 Stack frames
- [ ] 4.1.1.16 Recursion
- [ ] 4.1.2.1 Programming paradigms
- [ ] 4.1.2.2 Procedural programming, hierarchy charts
- [ ] 4.1.2.3 Object-oriented programming, class diagrams

**4.2 Fundamentals of data structures**

- [ ] 4.2.1.1 Data structures
- [ ] 4.2.1.2 Single- and multi-dimensional arrays
- [ ] 4.2.1.3 Records, text files and binary files
- [ ] 4.2.1.4 Abstract data types, static and dynamic structures
- [ ] 4.2.2.1 Linear, circular and priority queues
- [ ] 4.2.3.1 Stacks
- [ ] 4.2.4.1 Graphs, adjacency matrix and list
- [ ] 4.2.5.1 Trees and binary trees
- [ ] 4.2.6.1 Hash tables, collisions, rehashing
- [ ] 4.2.7.1 Dictionaries
- [ ] 4.2.8.1 Vectors, dot product, convex combinations

**4.3 Fundamentals of algorithms**

- [ ] 4.3.1.1 Breadth-first and depth-first search
- [ ] 4.3.2.1 Tree traversals
- [ ] 4.3.3.1 Reverse Polish notation
- [ ] 4.3.4.1 Linear search
- [ ] 4.3.4.2 Binary search
- [ ] 4.3.4.3 Binary tree search
- [ ] 4.3.5.1 Bubble sort
- [ ] 4.3.5.2 Merge sort
- [ ] 4.3.6.1 Dijkstra's shortest path algorithm

**4.4 Theory of computation**

- [ ] 4.4.1.1 Logic problems
- [ ] 4.4.1.2 Following and writing algorithms
- [ ] 4.4.1.3 Abstraction
- [ ] 4.4.1.4 Information hiding
- [ ] 4.4.1.5 Procedural abstraction
- [ ] 4.4.1.6 Functional abstraction
- [ ] 4.4.1.7 Data abstraction
- [ ] 4.4.1.8 Problem abstraction and reduction
- [ ] 4.4.1.9 Decomposition
- [ ] 4.4.1.10 Composition
- [ ] 4.4.1.11 Automation
- [ ] 4.4.2.1 Finite state machines, Mealy machines
- [ ] 4.4.2.2 Sets and set operations
- [ ] 4.4.2.3 Regular expressions
- [ ] 4.4.2.4 Regular languages
- [ ] 4.4.3.1 BNF and syntax diagrams
- [ ] 4.4.4.1 Comparing algorithms
- [ ] 4.4.4.2 Functions and permutations for Big-O
- [ ] 4.4.4.3 Order of complexity
- [ ] 4.4.4.4 Limits of computation
- [ ] 4.4.4.5 Tractable and intractable problems
- [ ] 4.4.4.6 Computable and non-computable problems
- [ ] 4.4.4.7 The Halting problem
- [ ] 4.4.5.1 Turing machines

**4.13 Systematic approach to problem solving**

- [ ] 4.13.1.1 Analysis
- [ ] 4.13.1.2 Design
- [ ] 4.13.1.3 Implementation
- [ ] 4.13.1.4 Testing
- [ ] 4.13.1.5 Evaluation

#### Paper 2 content (4.5 to 4.12) - WEAK

**4.5 Fundamentals of data representation**

- [ ] 4.5.1.1 Natural numbers
- [ ] 4.5.1.2 Integers
- [ ] 4.5.1.3 Rational numbers
- [ ] 4.5.1.4 Irrational numbers
- [ ] 4.5.1.5 Real numbers
- [ ] 4.5.1.6 Ordinal numbers
- [ ] 4.5.1.7 Counting and measurement
- [ ] 4.5.2.1 Number bases: binary, decimal, hexadecimal
- [ ] 4.5.3.1 Bits and bytes
- [ ] 4.5.3.2 Units and prefixes
- [ ] 4.5.4.1 Unsigned binary
- [ ] 4.5.4.2 Unsigned binary addition and multiplication
- [ ] 4.5.4.3 Two's complement
- [ ] 4.5.4.4 Fixed point and floating point
- [ ] 4.5.4.5 Rounding errors
- [ ] 4.5.4.6 Absolute and relative errors
- [ ] 4.5.4.7 Range and precision
- [ ] 4.5.4.8 Normalisation
- [ ] 4.5.4.9 Underflow and overflow
- [ ] 4.5.5.1 Character form of a digit
- [ ] 4.5.5.2 ASCII and Unicode
- [ ] 4.5.5.3 Error checking and correction
- [ ] 4.5.6.1 Bit patterns for images and sound
- [ ] 4.5.6.2 Analogue and digital
- [ ] 4.5.6.3 ADC and DAC
- [ ] 4.5.6.4 Bitmapped graphics
- [ ] 4.5.6.5 Vector graphics
- [ ] 4.5.6.6 Vector versus bitmap
- [ ] 4.5.6.7 Digital sound, Nyquist
- [ ] 4.5.6.8 MIDI
- [ ] 4.5.6.9 Compression
- [ ] 4.5.6.10 Encryption: Caesar and Vernam

**4.6 Fundamentals of computer systems**

- [ ] 4.6.1.1 Hardware and software
- [ ] 4.6.1.2 Classification of software
- [ ] 4.6.1.3 System software
- [ ] 4.6.1.4 Role of an operating system
- [ ] 4.6.2.1 Classification of programming languages
- [ ] 4.6.3.1 Translators, bytecode
- [ ] 4.6.4.1 Logic gates, adders, D-type flip-flop
- [ ] 4.6.5.1 Boolean algebra, De Morgan's laws

**4.7 Computer organisation and architecture**

- [ ] 4.7.1.1 Internal components, buses, von Neumann and Harvard
- [ ] 4.7.2.1 Stored program concept
- [ ] 4.7.3.1 Processor components and registers
- [ ] 4.7.3.2 Fetch-Execute cycle
- [ ] 4.7.3.3 Instruction sets, opcodes and operands
- [ ] 4.7.3.4 Immediate and direct addressing
- [ ] 4.7.3.5 Assembly language operations
- [ ] 4.7.3.6 Interrupts
- [ ] 4.7.3.7 Processor performance
- [ ] 4.7.4.1 Input and output devices
- [ ] 4.7.4.2 Secondary storage

**4.8 Consequences of uses of computing**

- [ ] 4.8.1 Moral, ethical, legal and cultural issues

**4.9 Communication and networking**

- [ ] 4.9.1.1 Serial, parallel, synchronous, asynchronous
- [ ] 4.9.1.2 Baud rate, bit rate, bandwidth, latency, protocol
- [ ] 4.9.2.1 Star and bus topologies
- [ ] 4.9.2.2 Peer-to-peer and client-server
- [ ] 4.9.2.3 WiFi, CSMA/CA, SSID
- [ ] 4.9.3.1 The Internet, packets, routing, DNS
- [ ] 4.9.3.2 Firewalls, encryption, certificates, malware
- [ ] 4.9.4.1 TCP/IP stack, sockets, ports
- [ ] 4.9.4.2 Application layer protocols
- [ ] 4.9.4.3 IP address structure
- [ ] 4.9.4.4 Subnet masking
- [ ] 4.9.4.5 IPv4 and IPv6
- [ ] 4.9.4.6 Public and private IP addresses
- [ ] 4.9.4.7 DHCP
- [ ] 4.9.4.8 NAT
- [ ] 4.9.4.9 Port forwarding
- [ ] 4.9.4.10 Client-server model, WebSocket, CRUD, REST, JSON and XML
- [ ] 4.9.4.11 Thin and thick clients

**4.10 Databases**

- [ ] 4.10.1 Data models and entity relationships
- [ ] 4.10.2 Relational databases and keys
- [ ] 4.10.3 Normalisation to third normal form
- [ ] 4.10.4 SQL
- [ ] 4.10.5 Client-server databases, concurrent access

**4.11 Big Data**

- [ ] 4.11.1 Volume, velocity, variety; fact-based model; graph schema

**4.12 Functional programming**

- [ ] 4.12.1.1 Function types, domain, co-domain
- [ ] 4.12.1.2 First-class objects
- [ ] 4.12.1.3 Function application
- [ ] 4.12.1.4 Partial application
- [ ] 4.12.1.5 Composition of functions
- [ ] 4.12.2.1 Higher-order functions: map, filter, fold
- [ ] 4.12.3.1 List processing
