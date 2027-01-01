# Revision app: specification

Status: approved. Every topic in the checklist is built, with at least three question types each.

## 1. Interview answers

| Item | Answer |
|---|---|
| Maths | Pearson Edexcel A-level, 9MA0 |
| Further Maths | Pearson Edexcel A-level, 9FM0, with Further Mechanics 1 and Decision Mathematics 1 |
| Computer Science | AQA A-level, 7517, programming in C# |
| Exams | Summer 2027 |
| Target | A or A* in each subject |
| Course progress | Not taught yet, so switched off until turned on in Topics: Year 2 Statistics and Mechanics; FM1 momentum as a vector, Hooke's law and collisions in two dimensions; Core Pure sections 5 (part) and 9; Computer Science except 4.6, 4.9 and 4.10 |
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
- **Handwriting, two ways.** (1) A stylus working space under each question, open on tablets and laptops and folded on phones. It gets longer as you write. (2) "Save as PDF" for any question, session or mock, laid out with writing space, to open in Goodnotes. The layout also works in split screen next to Goodnotes. Handwriting is for self-marking: it isn't read or marked automatically, and the app can't see what you write in Goodnotes. Opening these PDFs in Goodnotes has to be tried on your tablet in stage 1.
- **Eraser and pen button.** The eraser removes only what is under its circle, in three sizes. One press of the pen button while hovering switches between pen and eraser, because Chrome on Android hides the button while the pen touches the screen. Settings has a test page for it.
- **Practice by number or by time.** 1 to 100 questions, 10 at first. Different questions come first, and none is shown twice. "Keep going" adds another set, and an unfinished set is kept.
- **Maths keypad.** On a touch screen, answers are built with large keys and shown as proper maths. A button switches to the keyboard, which S Pen handwriting needs. On a laptop typing stays normal.
- **Saved questions.** Any question can be saved for later with its exact numbers, answers, pen working and a short note. This is not a mistake and changes no marks, weak topics or repeats. It stays until it is removed.
- **Full working.** Maths and Further Maths solutions show the method and why, then every step on its own line with a reason, and the mark beside the step that earns it. The mark scheme below shows the working for each mark. Every line is checked by machine for many sets of numbers.
- **Normal mock or A* mock** (added January 2027). In a normal mock about 10% of the marks are Foundation, 30% Standard, 40% Exam-style and 20% A* questions (an estimate, from the grade boundaries of real papers). Before January 2027 it was about half Exam-style and half A*. In an A* mock every question is an A* question. Computer Science Paper 1 does not have enough of them for its programming sections, so these are filled up with exam-style questions, and the app says so. The scores are kept apart and do not count for readiness.
- **Two kinds of mock.** Exam mode has no solutions until the end. Practice mode has "Show solution" on every question: it locks the typed answer, stops the clock, and is counted and labelled apart from real mock scores. The last 10 mocks are kept with answers, pen working and solutions.
- **Mistake book.** Every question where marks are lost is kept with its exact words and numbers, the answers, the marks, the date and the pen working. A reason for the lost marks is one tap and optional. It is part of the backup, and separate from the repeats after 1, 3, 7 and 21 days.
- **Pick the method.** A quick mode inside Practice: a real question, four ways to start, one tap, and a short reason. Rounds of 10 mix the topics and hide the topic name. Scores and mixed-up methods are kept apart from the marks for full questions.
- **Flashcards.** Formulas, identities, conditions and definitions, inside Practice. Each maths card is labelled "Learn this" or "In the booklet" from the official Pearson booklet. Cards come back after 1, 3, 7 and 21 days, and "Not yet" cards the next day. The owner can add their own cards with maths. Flashcards are kept apart from marks and mistakes.
- **C# tasks** can't be compiled on an offline tablet without a very large download. You write the code, then compare it with a tested solution and a mark scheme. Every solution is compiled and run in the test suite.
- **Reports** from "Report this question" are saved on the device with the question's type and seed, and go into the export file so the exact question can be rebuilt and fixed.

- **Real past papers** (added December 2026): the owner types in the marks and the reasons. Lost marks lead the plan. All 66 papers that are public are in a list, with links to the official question papers and mark schemes and with the questions, marks and topics filled in. No real exam questions are stored.
- **Private exam file** (added January 2027): practice for the real Skeleton Program, loaded by the user and only kept on the device. Nothing from AQA is in the app or in this repository.
- **Learn it** (added December 2026): every topic that starts switched off has a page with the key idea, one full example and three easy questions. The texts are our own and have not been checked by a teacher; the page says so.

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
- Every formula on a flashcard is worked out a second way where possible. The others show "unreviewed".
- Theory questions and definitions show "unreviewed" until the owner approves them.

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
| [Pearson formulae booklet](https://qualifications.pearson.com/content/dam/pdf/A%20Level/Mathematics/2017/specification-and-sample-assesment/pearson-edexcel-a-level-gce-in-mathematics-formulae-book.pdf) | Issue 1, July 2017 | For 9MA0 and 9FM0. Used for the labels on the flashcards |

## 9. Topic checklist

321 points: Maths 89 (Pure 62, Statistics 14, Mechanics 13), Further Maths 81 (Core Pure 54, FM1 9, D1 18), Computer Science 151. References are the official ones and were compared with the PDFs by script. Wording is shortened. Tick a point when its questions are built and pass every check. Some points hold two or three separate skills. The app shows these as separate topics, and here they are indented with a letter after the number (`js/core/split.js`).

### 9MA0 Maths

#### Pure (Papers 1 and 2)

**1 Proof**

- [x] 1.1 Proof by deduction, exhaustion and counter-example
  - [x] 1.1b Proof by contradiction

**2 Algebra and functions**

- [x] 2.1 Laws of indices, rational exponents
- [x] 2.2 Surds and rationalising denominators
- [x] 2.3 Quadratics: graphs, discriminant, completing the square, quadratics in a function of x
- [x] 2.4 Simultaneous equations, linear and quadratic
- [x] 2.5 Linear and quadratic inequalities, set notation, shaded regions
- [x] 2.6 Polynomials, factor theorem, algebraic division
  - [x] 2.6b Algebraic fractions (rational expressions)
- [x] 2.7 Curve sketching, reciprocal graphs, proportion
  - [x] 2.7b The modulus function: graphs, equations and inequalities
- [x] 2.8 Composite and inverse functions, domain and range
- [x] 2.9 Graph transformations and combinations of them
- [x] 2.10 Partial fractions
- [x] 2.11 Functions in modelling, limitations and refinements

**3 Coordinate geometry**

- [x] 3.1 Straight lines, parallel and perpendicular, linear models
- [x] 3.2 Circles, tangents, chords, circumcircles
- [x] 3.3 Parametric equations and Cartesian conversion
- [x] 3.4 Parametric equations in modelling

**4 Sequences and series**

- [x] 4.1 Binomial expansion, positive integer n
  - [x] 4.1b Binomial expansion, rational n and range of validity
- [x] 4.2 Sequences by formula or recurrence; increasing, decreasing, periodic
- [x] 4.3 Sigma notation
- [x] 4.4 Arithmetic sequences and series, with proof of the sum
- [x] 4.5 Geometric sequences and series, sum to infinity, with proof of the sum
- [x] 4.6 Modelling with sequences and series

**5 Trigonometry**

- [x] 5.1 Sine rule, cosine rule, area of a triangle
  - [x] 5.1b Radians, arcs, sectors and segments
- [x] 5.2 Small angle approximations
- [x] 5.3 Trig graphs, symmetry, period, exact values
- [x] 5.4 Sec, cosec, cot; arcsin, arccos, arctan
- [x] 5.5 Tan and Pythagorean identities
- [x] 5.6 Compound and double angle formulae
  - [x] 5.6b The form R cos(x ± α) or R sin(x ± α)
- [x] 5.7 Solving trig equations in an interval
- [x] 5.8 Proving trig identities
- [x] 5.9 Trig in context

**6 Exponentials and logarithms**

- [x] 6.1 Graphs of a^x and e^x
- [x] 6.2 Gradient of e^(kx) and why exponential models suit
- [x] 6.3 Logs as inverses, ln x, equations with e and ln
- [x] 6.4 Laws of logarithms
- [x] 6.5 Solving a^x = b
- [x] 6.6 Log graphs to estimate parameters
- [x] 6.7 Exponential growth and decay models

**7 Differentiation**

- [x] 7.1 Differentiation from first principles, gradient as a limit
  - [x] 7.1b Second derivative, convex and concave, points of inflection
- [x] 7.2 Differentiating powers, exponentials, trig and ln
- [x] 7.3 Tangents and normals
  - [x] 7.3b Stationary points, optimisation, increasing and decreasing
- [x] 7.4 Chain rule, and the derivative of an inverse function
  - [x] 7.4b Product rule and quotient rule
  - [x] 7.4c Connected rates of change
- [x] 7.5 Implicit differentiation
  - [x] 7.5b Parametric differentiation
- [x] 7.6 Forming differential equations

**8 Integration**

- [x] 8.1 Fundamental Theorem of Calculus
- [x] 8.2 Integrating standard functions
  - [x] 8.2b Integrating with trig identities
- [x] 8.3 Definite integrals, area under and between curves, parametric areas
- [x] 8.4 Integration as the limit of a sum
- [x] 8.5 Integration by substitution, and the reverse chain rule
  - [x] 8.5b Integration by parts
- [x] 8.6 Integration using partial fractions
- [x] 8.7 Separable differential equations
- [x] 8.8 Interpreting solutions of differential equations

**9 Numerical methods**

- [x] 9.1 Locating roots by sign change, and how it fails
- [x] 9.2 Iteration, cobweb and staircase diagrams
- [x] 9.3 Newton-Raphson and other recurrences, and how they fail
- [x] 9.4 Trapezium rule, over- and under-estimates
- [x] 9.5 Numerical methods in context

**10 Vectors**

- [x] 10.1 Vectors in 2D and 3D
- [x] 10.2 Magnitude, direction, unit vectors
- [x] 10.3 Vector addition and scalar multiples
- [x] 10.4 Position vectors and distance between points
- [x] 10.5 Vector problems in geometry and context

#### Statistics (Paper 3, Section A) - WEAK

**1 Statistical sampling**

- [x] 1.1 Populations, censuses and samples; five sampling methods and critique

**2 Data presentation and interpretation**

- [x] 2.1 Histograms, box plots, cumulative frequency, frequency polygons
- [x] 2.2 Scatter diagrams, regression lines, log-linear change of variable, correlation
- [x] 2.3 Averages, spread, standard deviation, coding, interpolation
- [x] 2.4 Outliers, cleaning data, choosing presentations

**3 Probability**

- [x] 3.1 Mutually exclusive and independent events
- [x] 3.2 Tree diagrams
  - [x] 3.2c Venn diagrams and two-way tables
- [x] 3.3 Modelling with probability and critiquing assumptions

**4 Statistical distributions**

- [x] 4.1 Discrete random variables, discrete uniform distribution
  - [x] 4.1b Binomial distribution
- [x] 4.2 Normal distribution, finding the mean and s.d.
  - [x] 4.2b Normal approximation to the binomial, continuity correction
- [x] 4.3 Choosing a suitable distribution

**5 Hypothesis testing**

- [x] 5.1 Language of testing, critical regions, p-values, testing correlation
- [x] 5.2 Testing a binomial proportion
- [x] 5.3 Testing the mean of a normal distribution

#### Mechanics (Paper 3, Section B) - WEAK

**6 Quantities and units**

- [x] 6.1 SI and derived units, conversions

**7 Kinematics**

- [x] 7.1 Language of kinematics
- [x] 7.2 Displacement-time and velocity-time graphs
- [x] 7.3 Constant acceleration, 1D and 2D vectors
- [x] 7.4 Calculus in kinematics, 1D and 2D vectors
- [x] 7.5 Projectiles, including deriving formulae

**8 Forces and Newton's laws**

- [x] 8.1 Forces and Newton's first law
- [x] 8.2 Newton's second law, resolving, inclined planes
- [x] 8.3 Weight, gravity and vertical motion
- [x] 8.4 Newton's third law, pulleys, connected particles, equilibrium
- [x] 8.5 Resultant forces and motion in a plane
- [x] 8.6 Friction, limiting friction, rough surfaces

**9 Moments**

- [x] 9.1 Moments and equilibrium of beams and rods
  - [x] 9.1b Ladders and hinged rods

### 9FM0 Further Maths

#### Core Pure (Papers 1 and 2) - WEAK

**1 Proof**

- [x] 1.1 Induction: sums of series and recurrence relations
  - [x] 1.1b Induction: divisibility
  - [x] 1.1c Induction: powers of a matrix

**2 Complex numbers**

- [x] 2.1 Quadratics, cubics and quartics with real coefficients
- [x] 2.2 Arithmetic of complex numbers
- [x] 2.3 Conjugates and conjugate pairs of roots
- [x] 2.4 Argand diagrams
- [x] 2.5 Modulus-argument form
- [x] 2.6 Multiplying and dividing in modulus-argument form
- [x] 2.7 Loci and regions
- [x] 2.8 De Moivre's theorem, multiple angles, powers of sine and cosine
  - [x] 2.8b Sums of sine and cosine series, C + iS
- [x] 2.9 Exponential form
- [x] 2.10 nth roots of a complex number
- [x] 2.11 Roots of unity in geometry

**3 Matrices**

- [x] 3.1 Matrix arithmetic
- [x] 3.2 Zero and identity matrices
- [x] 3.3 Transformations in 2D, successive transformations
  - [x] 3.3b Transformations in 3D
- [x] 3.4 Invariant points and lines
- [x] 3.5 Determinants as scale factors, orientation
- [x] 3.6 Singular matrices, inverse of a 2 by 2 matrix
  - [x] 3.6b Inverse of a 3 by 3 matrix
- [x] 3.7 Solving three simultaneous equations with an inverse
- [x] 3.8 Geometry of three planes

**4 Further algebra and functions**

- [x] 4.1 Roots and coefficients up to quartics
- [x] 4.2 Equations with linearly transformed roots
- [x] 4.3 Sums of integers, squares and cubes
- [x] 4.4 Method of differences
- [x] 4.5 Maclaurin series with general term
- [x] 4.6 Standard Maclaurin series and validity

**5 Further calculus**

- [x] 5.1 Volumes of revolution, Cartesian and parametric
- [x] 5.2 Improper integrals
- [x] 5.3 Mean value of a function
- [x] 5.4 Partial fractions with quadratic factors ax^2 + c
- [x] 5.5 Differentiating inverse trig functions
- [x] 5.6 Integrals leading to arcsin and arctan, trig substitution

**6 Further vectors**

- [x] 6.1 Lines in 3D, intersecting, parallel and skew
- [x] 6.2 Planes in vector and Cartesian form
- [x] 6.3 Scalar product, r.n = k, angles between lines and planes
- [x] 6.4 Perpendicularity
- [x] 6.5 Where lines and planes meet, reflections in a plane
  - [x] 6.5b Perpendicular distances: points, lines and planes

**7 Polar coordinates**

- [x] 7.1 Polar and Cartesian conversion
- [x] 7.2 Sketching polar curves
- [x] 7.3 Areas enclosed by polar curves
  - [x] 7.3b Tangents to polar curves

**8 Hyperbolic functions**

- [x] 8.1 Definitions, graphs, domains, ranges
- [x] 8.2 Differentiating and integrating hyperbolics
- [x] 8.3 Inverse hyperbolic functions
- [x] 8.4 Logarithmic forms, derived and used
- [x] 8.5 Integrals leading to arsinh and arcosh

**9 Differential equations**

- [x] 9.1 Integrating factor
- [x] 9.2 General and particular solutions, families of curves
- [x] 9.3 Modelling with differential equations
- [x] 9.4 Second order homogeneous, auxiliary equation
- [x] 9.5 Second order non-homogeneous, particular integrals
- [x] 9.6 Discriminant cases of the auxiliary equation
- [x] 9.7 Simple harmonic motion
- [x] 9.8 Damped and forced oscillations
- [x] 9.9 Coupled first order equations

#### Further Mechanics 1 (Paper 3C) - WEAK

**1 Momentum and impulse**

- [x] 1.1 Impulse-momentum principle, conservation of momentum
- [x] 1.2 Momentum and impulse as vectors

**2 Work, energy and power**

- [x] 2.1 Work, energy and the work-energy principle
  - [x] 2.1b Power, driving force and variable resistance

**3 Elastic strings and springs**

- [x] 3.1 Hooke's law
- [x] 3.2 Elastic potential energy with the work-energy principle

**4 Elastic collisions in one dimension**

- [x] 4.1 Newton's law of restitution, kinetic energy lost
- [x] 4.2 Successive impacts, sphere and wall

**5 Elastic collisions in two dimensions**

- [x] 5.1 Oblique impacts, spheres and a fixed surface
- [x] 5.2 Successive oblique impacts with planes

#### Decision Mathematics 1 (Paper 3D) - WEAK

**1 Algorithms and graph theory**

- [x] 1.1 Running algorithms from flow charts or text, order of an algorithm
- [x] 1.2 Bin packing
  - [x] 1.2b Bubble sort and quick sort
- [x] 1.3 Eulerian and semi-Eulerian graphs; complete, planar, isomorphic
- [x] 1.4 Planarity algorithm, Hamiltonian cycles

**2 Algorithms on graphs**

- [x] 2.1 Prim's (including matrix form) and Kruskal's algorithms
- [x] 2.2 Dijkstra's algorithm (shortest path)
  - [x] 2.2b Floyd's algorithm (all shortest paths)

**3 Algorithms on graphs II**

- [x] 3.1 Route inspection, up to four odd nodes
- [x] 3.2 Travelling salesman: bounds, nearest neighbour, short cuts

**4 Critical path analysis**

- [x] 4.1 Activity networks from precedence tables, dummies
- [x] 4.2 Precedence tables from networks
- [x] 4.3 Early and late times, critical activities, lower bound for workers
- [x] 4.4 Total float and Gantt charts
- [x] 4.5 Resource histograms and levelling
- [x] 4.6 Scheduling with fewest workers

**5 Linear programming**

- [x] 5.1 Formulation; slack, surplus and artificial variables
- [x] 5.2 Graphical solution, objective line, vertex method, integer solutions
- [x] 5.3 Simplex algorithm
- [x] 5.4 Two-stage simplex and big-M

### 7517 Computer Science

#### Paper 1 content (4.1 to 4.4, with skills from 4.13) - WEAK

**4.1 Fundamentals of programming**

- [x] 4.1.1.1 Data types, including user-defined
- [x] 4.1.1.2 Programming concepts: sequence, selection, iteration
- [x] 4.1.1.3 Arithmetic operations
- [x] 4.1.1.4 Relational operations
- [x] 4.1.1.5 Boolean operations
- [x] 4.1.1.6 Constants and variables
- [x] 4.1.1.7 String handling and conversions
- [x] 4.1.1.8 Random numbers
- [x] 4.1.1.9 Exception handling
- [x] 4.1.1.10 Subroutines
- [x] 4.1.1.11 Parameters
- [x] 4.1.1.12 Returning values
- [x] 4.1.1.13 Local variables
- [x] 4.1.1.14 Global variables
- [x] 4.1.1.15 Stack frames
- [x] 4.1.1.16 Recursion
- [x] 4.1.2.1 Programming paradigms
- [x] 4.1.2.2 Procedural programming, hierarchy charts
- [x] 4.1.2.3 Object-oriented programming, class diagrams

**4.2 Fundamentals of data structures**

- [x] 4.2.1.1 Data structures
- [x] 4.2.1.2 Single- and multi-dimensional arrays
- [x] 4.2.1.3 Records, text files and binary files
- [x] 4.2.1.4 Abstract data types, static and dynamic structures
- [x] 4.2.2.1 Linear, circular and priority queues
- [x] 4.2.3.1 Stacks
- [x] 4.2.4.1 Graphs, adjacency matrix and list
- [x] 4.2.5.1 Trees and binary trees
- [x] 4.2.6.1 Hash tables, collisions, rehashing
- [x] 4.2.7.1 Dictionaries
- [x] 4.2.8.1 Vectors, dot product, convex combinations

**4.3 Fundamentals of algorithms**

- [x] 4.3.1.1 Breadth-first and depth-first search
- [x] 4.3.2.1 Tree traversals
- [x] 4.3.3.1 Reverse Polish notation
- [x] 4.3.4.1 Linear search
- [x] 4.3.4.2 Binary search
- [x] 4.3.4.3 Binary tree search
- [x] 4.3.5.1 Bubble sort
- [x] 4.3.5.2 Merge sort
- [x] 4.3.6.1 Dijkstra's shortest path algorithm

**4.4 Theory of computation**

- [x] 4.4.1.1 Logic problems
- [x] 4.4.1.2 Following and writing algorithms
- [x] 4.4.1.3 Abstraction
- [x] 4.4.1.4 Information hiding
- [x] 4.4.1.5 Procedural abstraction
- [x] 4.4.1.6 Functional abstraction
- [x] 4.4.1.7 Data abstraction
- [x] 4.4.1.8 Problem abstraction and reduction
- [x] 4.4.1.9 Decomposition
- [x] 4.4.1.10 Composition
- [x] 4.4.1.11 Automation
- [x] 4.4.2.1 Finite state machines, Mealy machines
- [x] 4.4.2.2 Sets and set operations
- [x] 4.4.2.3 Regular expressions
- [x] 4.4.2.4 Regular languages
- [x] 4.4.3.1 BNF and syntax diagrams
- [x] 4.4.4.1 Comparing algorithms
- [x] 4.4.4.2 Functions and permutations for Big-O
- [x] 4.4.4.3 Order of complexity
- [x] 4.4.4.4 Limits of computation
- [x] 4.4.4.5 Tractable and intractable problems
- [x] 4.4.4.6 Computable and non-computable problems
- [x] 4.4.4.7 The Halting problem
- [x] 4.4.5.1 Turing machines

**4.13 Systematic approach to problem solving**

- [x] 4.13.1.1 Analysis
- [x] 4.13.1.2 Design
- [x] 4.13.1.3 Implementation
- [x] 4.13.1.4 Testing
- [x] 4.13.1.5 Evaluation

#### Paper 2 content (4.5 to 4.12) - WEAK

**4.5 Fundamentals of data representation**

- [x] 4.5.1.1 Natural numbers
- [x] 4.5.1.2 Integers
- [x] 4.5.1.3 Rational numbers
- [x] 4.5.1.4 Irrational numbers
- [x] 4.5.1.5 Real numbers
- [x] 4.5.1.6 Ordinal numbers
- [x] 4.5.1.7 Counting and measurement
- [x] 4.5.2.1 Number bases: binary, decimal, hexadecimal
- [x] 4.5.3.1 Bits and bytes
- [x] 4.5.3.2 Units and prefixes
- [x] 4.5.4.1 Unsigned binary
- [x] 4.5.4.2 Unsigned binary addition and multiplication
- [x] 4.5.4.3 Two's complement
- [x] 4.5.4.4 Fixed point and floating point
- [x] 4.5.4.5 Rounding errors
- [x] 4.5.4.6 Absolute and relative errors
- [x] 4.5.4.7 Range and precision
- [x] 4.5.4.8 Normalisation
- [x] 4.5.4.9 Underflow and overflow
- [x] 4.5.5.1 Character form of a digit
- [x] 4.5.5.2 ASCII and Unicode
- [x] 4.5.5.3 Error checking and correction
- [x] 4.5.6.1 Bit patterns for images and sound
- [x] 4.5.6.2 Analogue and digital
- [x] 4.5.6.3 ADC and DAC
- [x] 4.5.6.4 Bitmapped graphics
- [x] 4.5.6.5 Vector graphics
- [x] 4.5.6.6 Vector versus bitmap
- [x] 4.5.6.7 Digital sound, Nyquist
- [x] 4.5.6.8 MIDI
- [x] 4.5.6.9 Compression
- [x] 4.5.6.10 Encryption: Caesar and Vernam

**4.6 Fundamentals of computer systems**

- [x] 4.6.1.1 Hardware and software
- [x] 4.6.1.2 Classification of software
- [x] 4.6.1.3 System software
- [x] 4.6.1.4 Role of an operating system
- [x] 4.6.2.1 Classification of programming languages
- [x] 4.6.3.1 Translators, bytecode
- [x] 4.6.4.1 Logic gates, adders, D-type flip-flop
- [x] 4.6.5.1 Boolean algebra, De Morgan's laws

**4.7 Computer organisation and architecture**

- [x] 4.7.1.1 Internal components, buses, von Neumann and Harvard
- [x] 4.7.2.1 Stored program concept
- [x] 4.7.3.1 Processor components and registers
- [x] 4.7.3.2 Fetch-Execute cycle
- [x] 4.7.3.3 Instruction sets, opcodes and operands
- [x] 4.7.3.4 Immediate and direct addressing
- [x] 4.7.3.5 Assembly language operations
- [x] 4.7.3.6 Interrupts
- [x] 4.7.3.7 Processor performance
- [x] 4.7.4.1 Input and output devices
- [x] 4.7.4.2 Secondary storage

**4.8 Consequences of uses of computing**

- [x] 4.8.1 Moral, ethical, legal and cultural issues

**4.9 Communication and networking**

- [x] 4.9.1.1 Serial, parallel, synchronous, asynchronous
- [x] 4.9.1.2 Baud rate, bit rate, bandwidth, latency, protocol
- [x] 4.9.2.1 Star and bus topologies
- [x] 4.9.2.2 Peer-to-peer and client-server
- [x] 4.9.2.3 WiFi, CSMA/CA, SSID
- [x] 4.9.3.1 The Internet, packets, routing, DNS
- [x] 4.9.3.2 Firewalls, encryption, certificates, malware
- [x] 4.9.4.1 TCP/IP stack, sockets, ports
- [x] 4.9.4.2 Application layer protocols
- [x] 4.9.4.3 IP address structure
- [x] 4.9.4.4 Subnet masking
- [x] 4.9.4.5 IPv4 and IPv6
- [x] 4.9.4.6 Public and private IP addresses
- [x] 4.9.4.7 DHCP
- [x] 4.9.4.8 NAT
- [x] 4.9.4.9 Port forwarding
- [x] 4.9.4.10 Client-server model, WebSocket, CRUD, REST, JSON and XML
- [x] 4.9.4.11 Thin and thick clients

**4.10 Databases**

- [x] 4.10.1 Data models and entity relationships
- [x] 4.10.2 Relational databases and keys
- [x] 4.10.3 Normalisation to third normal form
- [x] 4.10.4 SQL
- [x] 4.10.5 Client-server databases, concurrent access

**4.11 Big Data**

- [x] 4.11.1 Volume, velocity, variety; fact-based model; graph schema

**4.12 Functional programming**

- [x] 4.12.1.1 Function types, domain, co-domain
- [x] 4.12.1.2 First-class objects
- [x] 4.12.1.3 Function application
- [x] 4.12.1.4 Partial application
- [x] 4.12.1.5 Composition of functions
- [x] 4.12.2.1 Higher-order functions: map, filter, fold
- [x] 4.12.3.1 List processing
