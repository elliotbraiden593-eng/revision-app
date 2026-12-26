// Flashcards for Computer Science. The format is explained in pure.js. There is no formulae booklet for this subject, so every label is L.
export const CS = String.raw`
# cs:4.1.1.1
datatype ¦ L? ¦ What does the data type of a variable decide? ¦ Which values it can hold, how they are stored in memory, and which operations can be done on them.
userdef ¦ L? ¦ What is a user-defined data type? ¦ A type that the programmer makes from types that the language already has, for example a record with a string field and an integer field.
pointer ¦ L? ¦ What does a pointer or reference variable store? ¦ A memory address: where an object that was created while the program runs is stored.
# cs:4.1.1.2
threeparts ¦ L? ¦ Name the three basic structures that you can use to build any imperative program. ¦ Sequence, selection and iteration
iteration ¦ L? ¦ The difference between definite and indefinite iteration ¦ Definite: the number of repeats is known before the loop starts, for example <code>for</code>.<br>Indefinite: the loop repeats until a condition changes, for example <code>while</code>.
prepost ¦ L? ¦ Condition at the start of a loop or at the end: what is the difference? ¦ At the start (<code>while</code>): the body may never run.<br>At the end (<code>do ... while</code>): the body always runs at least once.
identifiers ¦ L? ¦ Why should identifiers have meaningful names? ¦ The code is easier to understand, so it is easier to find errors and to change it later, also for other programmers.
# cs:4.1.1.3
divmod ¦ L ¦ What are <code>17 / 5</code> and <code>17 % 5</code> in C# with integers? ¦ <code>17 / 5</code> is $3$, the whole part.<br><code>17 % 5</code> is $2$, the remainder.
truncate ¦ L? ¦ The difference between rounding and truncating ¦ Rounding gives the nearest value to the number of places that you want.<br>Truncating cuts off the extra digits and does not look at them.
# cs:4.1.1.4
relational ¦ L? ¦ Write "equal to", "not equal to" and "less than or equal to" in C#. ¦ <code>==</code>, <code>!=</code> and <code>&lt;=</code>
# cs:4.1.1.5
xor ¦ L ¦ When does A XOR B give true? ¦ When exactly one of A and B is true.
boolops ¦ L? ¦ Write NOT, AND and OR in C#. ¦ <code>!</code>, <code>&amp;&amp;</code> and <code>||</code>
# cs:4.1.1.6
varconst ¦ L? ¦ The difference between a variable and a constant ¦ The value of a variable can change while the program runs. The value of a constant is set once and cannot change.
whyconst ¦ L? ¦ Give two advantages of named constants. ¦ 1. The name makes the code easier to understand.<br>2. To change the value, you edit one place only. This also prevents mistakes.
# cs:4.1.1.7
charcode ¦ L? ¦ What is a character code? ¦ The number that stands for a character in a character set, for example $65$ for <code>A</code> in ASCII.
concat ¦ L? ¦ What is concatenation? ¦ Joining strings end to end to make one string.
substring ¦ L? ¦ In C#, what does <code>s.Substring(2, 3)</code> return? ¦ $3$ characters, starting at index $2$. The first character has index $0$.
# cs:4.1.1.8
pseudorandom ¦ L? ¦ Why are the random numbers of a program called pseudorandom? ¦ An algorithm works them out from a start value (a seed). The same seed gives the same sequence.
rndnext ¦ L? ¦ In C#, which values can <code>rnd.Next(1, 7)</code> give? ¦ $1$ to $6$. The upper limit is not included.
# cs:4.1.1.9
exception ¦ L? ¦ What is exception handling? ¦ Code that deals with an error that happens while the program runs, so that the program does not crash.
trycatch ¦ L? ¦ What do <code>try</code> and <code>catch</code> do? ¦ <code>try</code> holds the code that may cause an error. If an error happens, the program jumps to <code>catch</code> and runs that code.
# cs:4.1.1.10
subroutine ¦ L? ¦ What is a subroutine? ¦ A named block of code that is written separately and runs when its name is used in a statement (when it is called).
whysub ¦ L? ¦ Give three advantages of subroutines. ¦ 1. The same code can be used many times without writing it again.<br>2. Each one can be tested on its own.<br>3. The program is easier to read, and a team can share the work.
funcproc ¦ L? ¦ The difference between a function and a procedure ¦ A function returns a value to the code that called it. A procedure does not have to.
# cs:4.1.1.11
parameter ¦ L? ¦ What are parameters used for? ¦ To pass data into a subroutine. The interface of the subroutine says how many there are, their order and their types.
byref ¦ L? ¦ The difference between passing by value and passing by reference ¦ By value: the subroutine gets a copy, so the original does not change.<br>By reference: the subroutine gets the address, so it can change the original.
# cs:4.1.1.12
returnval ¦ L? ¦ What does a <code>return</code> statement do in a function? ¦ It ends the function and sends a value back to the place where the function was called.
# cs:4.1.1.13
local ¦ L? ¦ What are two properties of a local variable? ¦ 1. It exists only while its subroutine runs.<br>2. It can be used only inside that subroutine.
whylocal ¦ L? ¦ Why is it good practice to use local variables? ¦ Other parts of the program cannot change them by accident, the subroutine is easy to reuse and test, and the memory is free again when it ends.
# cs:4.1.1.14
global ¦ L? ¦ The difference between a global variable and a local variable ¦ A global variable can be used in the whole program and exists while the program runs. A local variable belongs to one subroutine.
# cs:4.1.1.15
stackframe ¦ L? ¦ What three things does a stack frame store? ¦ The return address, the parameters and the local variables of one subroutine call.
stackcall ¦ L? ¦ What happens to stack frames when a subroutine is called, and when it ends? ¦ Call: a new frame is pushed on to the call stack.<br>End: the frame is popped, and the program continues from the return address.
# cs:4.1.1.16
recursion ¦ L? ¦ What is a recursive subroutine? ¦ A subroutine that calls itself.
basecase ¦ L? ¦ What are the base case and the general case in recursion? ¦ Base case: the case that is solved without another call.<br>General case: the case that calls the subroutine again, with a value closer to the base case.
overflowrec ¦ L? ¦ What happens if recursion never reaches the base case? ¦ A stack frame is added for each call until the stack has no memory left. This is a stack overflow.
# cs:4.1.2.1
paradigm ¦ L? ¦ The difference between procedural and object-oriented programming ¦ Procedural: the program is a set of subroutines that work on data that is kept separately.<br>Object-oriented: the program is a set of objects, and each one holds its data together with the methods that use it.
# cs:4.1.2.2
structured ¦ L? ¦ What is the structured approach to programming? ¦ You break the problem into smaller parts (top-down design). You write each part as a subroutine with a clear interface, and use only sequence, selection and iteration.
hierarchy ¦ L? ¦ What does a hierarchy chart show? ¦ The subroutines of a program and which ones call which others.
# cs:4.1.2.3
class ¦ L? ¦ What are a class and an object? ¦ A class is a blueprint: it defines the attributes and the methods.<br>An object is one instance of a class, with its own attribute values.
instantiate ¦ L? ¦ What is instantiation? ¦ Making an object from a class. The constructor runs and sets the first values.
encapsulate ¦ L? ¦ What is encapsulation? ¦ Keeping the attributes together with the methods that use them in one object. Other code cannot use the private attributes directly, only through public methods.
inherit ¦ L? ¦ What is inheritance? ¦ A subclass gets the attributes and methods of its base class. It can add new ones or change some. It is an "is a" relationship.
polymorph ¦ L? ¦ What is polymorphism? ¦ The same method name can run different code. The class of the object decides which version runs.
override ¦ L? ¦ What is overriding? ¦ A subclass has its own version of a method that it inherited. The new version has the same name and parameters.
aggcomp ¦ L? ¦ The difference between aggregation and composition ¦ Both mean "has a".<br>Aggregation: the parts can exist without the whole.<br>Composition: when the whole is destroyed, the parts are destroyed too.
diamonds ¦ L? ¦ How does a class diagram show inheritance, aggregation and composition? ¦ Inheritance: an arrow to the base class.<br>Aggregation: a line with a white diamond at the whole.<br>Composition: a line with a black diamond at the whole.
access ¦ L? ¦ What do <code>+</code>, <code>-</code> and <code>#</code> mean in a class diagram? ¦ <code>+</code> public: any code can use it.<br><code>-</code> private: only this class can use it.<br><code>#</code> protected: this class and its subclasses can use it.
abstractvirt ¦ L? ¦ What are abstract, virtual and static methods? ¦ Abstract: it has no code, so a subclass must write it.<br>Virtual: it has code, but a subclass may override it.<br>Static: it belongs to the class, so you call it without an object.
favourcomp ¦ L? ¦ Why do designers often prefer composition to inheritance? ¦ It is more flexible. You can change a part without changing the whole class, and a change in a base class does not break many subclasses.
# cs:4.2.1.1
datastruct ¦ L? ¦ What is a data structure? ¦ A way to organise related data in memory, so that a program can use it efficiently.
# cs:4.2.1.2
array ¦ L? ¦ What is an array? ¦ A set of elements of the same data type under one name. You find each element with its index.
array2d ¦ L? ¦ What are one- and two-dimensional arrays good for? ¦ One-dimensional: a list or a vector.<br>Two-dimensional: a table or a matrix, with one index for the row and one for the column.
# cs:4.2.1.3
record ¦ L? ¦ What are a record and a field? ¦ A record is a group of related data items about one thing. Each item is a field, and the fields can have different types.
textbinary ¦ L? ¦ The difference between a text file and a binary file ¦ Text file: every byte or group of bytes is a character code, so people can read it in a text editor.<br>Binary file: the data is stored as it is in memory, so only a program that knows the format can use it. It is usually smaller.
# cs:4.2.1.4
adt ¦ L? ¦ What is an abstract data type? ¦ A description of the data and the operations on it. It does not say how they are implemented.
staticdynamic ¦ L? ¦ The difference between a static and a dynamic data structure ¦ Static: its size is fixed when it is made.<br>Dynamic: it can grow and shrink while the program runs.
staticpros ¦ L? ¦ Give one advantage and one disadvantage of a static data structure, compared with a dynamic one. ¦ Advantage: you can go to any element directly by its index, and no memory is needed for pointers.<br>Disadvantage: memory is wasted if it is not full, and it can become full.
heap ¦ L? ¦ What is the heap used for? ¦ It is a pool of free memory. A dynamic data structure takes memory from it when it grows, and gives it back when it shrinks.
# cs:4.2.2.1
queue ¦ L? ¦ How does a queue work? ¦ First in, first out (FIFO). New items join at the rear, and items leave from the front.
circular ¦ L? ¦ Why is a circular queue better than a linear queue in an array? ¦ It uses the empty spaces at the front again: after the last index, the pointers go back to the first index. A simple linear queue wastes those spaces or has to move all the items.
circularwrap ¦ L ¦ A circular queue uses indexes $0$ to $n - 1$. How do you move the rear pointer on by one? ¦ $\text{rear} = (\text{rear} + 1) \bmod n$
enqueue ¦ L? ¦ The steps to add an item to a circular queue ¦ 1. Check that the queue is not full.<br>2. Move the rear pointer on by one, and go back to the first index if it passes the end.<br>3. Put the item at the rear pointer.<br>4. Add one to the size.
priority ¦ L? ¦ How does a priority queue work? ¦ Each item has a priority. The item with the highest priority leaves first. Items with the same priority leave in the order that they joined.
# cs:4.2.3.1
stack ¦ L? ¦ How does a stack work? ¦ Last in, first out (LIFO). You add and remove items at the top only.
stackops ¦ L? ¦ What do push, pop and peek do? ¦ Push: adds an item to the top.<br>Pop: removes the top item and returns it.<br>Peek: returns the top item but leaves it there.
stackcheck ¦ L? ¦ What must you check before a push and before a pop? ¦ Push: that the stack is not full. If it is, you get a stack overflow.<br>Pop: that the stack is not empty. If it is, you get a stack underflow.
stackuses ¦ L? ¦ Give three uses of a stack. ¦ Stack frames for subroutine calls, working out expressions in Reverse Polish notation, and undo in a program. Reversing a list is another one.
# cs:4.2.4.1
graph ¦ L? ¦ What is a graph? ¦ A set of vertices (nodes) joined by edges (arcs). It shows relationships between things.
graphtypes ¦ L? ¦ What are a weighted graph and a directed graph? ¦ Weighted: each edge has a value, for example a distance.<br>Directed: each edge can be used in one direction only.
adjmatrix ¦ L? ¦ How does an adjacency matrix represent a graph? ¦ There is a row and a column for every vertex. The entry shows if there is an edge ($1$ or $0$), or the weight of the edge.
adjlist ¦ L? ¦ How does an adjacency list represent a graph? ¦ For each vertex there is a list of its neighbours, with the weights if the graph is weighted.
adjcompare ¦ L? ¦ When is an adjacency matrix better, and when is an adjacency list better? ¦ Matrix: when there are many edges, or when you often check if one edge exists, because this is quick.<br>List: when there are few edges, because it stores only the edges that exist and saves memory.
# cs:4.2.5.1
tree ¦ L? ¦ What is a tree? ¦ A connected, undirected graph with no cycles.
rootedtree ¦ L? ¦ What is a rooted tree? ¦ A tree where one vertex is chosen as the root. Every other node has exactly one parent. A node with no children is a leaf.
binarytree ¦ L? ¦ What is a binary tree? ¦ A rooted tree in which each node has at most two children.
bst ¦ L? ¦ How is a binary search tree ordered? ¦ For every node, the values in its left subtree are smaller and the values in its right subtree are larger.
# cs:4.2.6.1
hashtable ¦ L? ¦ How does a hash table store an item? ¦ A hashing algorithm turns the key into a position. The item is stored at that position, so it can be found without a search.
collision ¦ L? ¦ What is a collision in a hash table? ¦ Two different keys give the same hash value, so they would go to the same position.
rehash ¦ L? ¦ What are the two meanings of rehashing? ¦ 1. After a collision, use another algorithm, for example try the next position, until there is a free one.<br>2. When the table is too full, make a larger table and put every item in again with a new hashing algorithm.
hashfind ¦ L? ¦ How do you find an item in a hash table that uses the next free position after a collision? ¦ Hash the key and look at that position. If another key is there, look at the next positions until you find the key or an empty position.
goodhash ¦ L? ¦ What makes a good hashing algorithm? ¦ It is quick, it always gives the same result for the same key, it uses only positions in the table, and it spreads the keys evenly so that there are few collisions.
# cs:4.2.7.1
dictionary ¦ L? ¦ What is a dictionary? ¦ A collection of key-value pairs. You use the key to get its value.
# cs:4.2.8.1
vectorrep ¦ L? ¦ Give three ways to represent a vector in a program. ¦ A list of numbers, a one-dimensional array, and a dictionary that maps each index to its value. A vector can also be seen as a function.
vecadd ¦ L ¦ What do adding a vector and multiplying by a scalar do to a shape? ¦ Adding a vector: translation<br>Multiplying by a scalar: scaling
dotprod ¦ L ¦ The dot product of $u = [u_1, \dots, u_n]$ and $v = [v_1, \dots, v_n]$ ¦ $u \cdot v = u_1v_1 + u_2v_2 + \dots + u_nv_n$
convexcomb ¦ L ¦ What is a convex combination of $u$ and $v$? ¦ $\alpha u + \beta v$, where $\alpha, \beta \ge 0$ and $\alpha + \beta = 1$. It is a point on the line between them.
# cs:4.3.1.1
bfsdfs ¦ L? ¦ The difference between breadth-first and depth-first search ¦ Breadth-first: visits all the neighbours of a node before it goes further away. It uses a queue.<br>Depth-first: goes as far as it can along one route, then goes back. It uses a stack (or recursion).
bfsuse ¦ L? ¦ Give a use of breadth-first search and a use of depth-first search. ¦ Breadth-first: the shortest path in an unweighted graph.<br>Depth-first: finding a way through a maze.
# cs:4.3.2.1
traversals ¦ L? ¦ In what order do pre-order, in-order and post-order traversals visit a binary tree? ¦ Pre-order: node, left, right<br>In-order: left, node, right<br>Post-order: left, right, node
traversaluse ¦ L? ¦ Give a use of each tree traversal. ¦ Pre-order: copying a tree<br>In-order: listing a binary search tree in ascending order<br>Post-order: changing an expression tree to Reverse Polish, or emptying a tree
# cs:4.3.3.1
rpn ¦ L? ¦ Give two advantages of Reverse Polish notation. ¦ 1. It needs no brackets and no rules about the order of operations.<br>2. A computer can work it out easily with a stack.
rpneval ¦ L? ¦ How do you work out a Reverse Polish expression with a stack? ¦ Read from left to right. Push each number. For an operator, pop two values, do the operation and push the result. The first value popped is the right-hand one.
rpnex ¦ L ¦ Write $(3 + 4) \times 2$ in Reverse Polish notation. ¦ <code>3 4 + 2 *</code>
# cs:4.3.4.1
linsearch ¦ L? ¦ How does a linear search work, and what is its time complexity? ¦ It checks each item in turn until it finds the target or reaches the end. $O(n)$. The list does not need to be in order.
# cs:4.3.4.2
binsearch ¦ L? ¦ How does a binary search work, and what is its time complexity? ¦ The list must be in order. Compare the target with the middle item, then keep only the half that can contain it. Repeat. $O(\log n)$
binsearchmax ¦ L ¦ What is the greatest number of items that a binary search looks at in a list of $1000$? ¦ $10$, because $2^{10} = 1024$ is the first power of $2$ above $1000$.
# cs:4.3.4.3
bstsearch ¦ L? ¦ How do you search a binary search tree, and what is the time complexity? ¦ Start at the root. Go left if the target is smaller and right if it is larger, until you find it or reach an empty place. $O(\log n)$ for a balanced tree.
# cs:4.3.5.1
bubblecs ¦ L? ¦ The time complexity of a bubble sort, and why ¦ $O(n^2)$. There are up to $n - 1$ passes, and each pass makes up to $n - 1$ comparisons: one loop inside another.
# cs:4.3.5.2
mergesort ¦ L? ¦ How does a merge sort work, and what is its time complexity? ¦ Split the list in half again and again until each part has one item. Then merge pairs of sorted parts until there is one list. $O(n\log n)$. It is a "divide and conquer" method.
mergevsbubble ¦ L? ¦ Give one advantage and one disadvantage of a merge sort compared with a bubble sort. ¦ Advantage: it is much faster for a long list.<br>Disadvantage: it needs extra memory for the parts of the list.
# cs:4.3.6.1
dijkstrause ¦ L? ¦ What does Dijkstra's algorithm do? Give two uses. ¦ It finds the shortest path from one node to every other node in a weighted graph.<br>Uses: route planning in a satnav, and choosing routes for packets in a network.
# cs:4.4.1.1
logicproblem ¦ L? ¦ How do you check a solution to a logic problem? ¦ Test it against every condition in the question. Then check that no other solution is possible, if the question says that there is only one.
# cs:4.4.1.2
algdef ¦ L? ¦ What is an algorithm? ¦ A set of steps that completes a task and that always ends.
handtrace ¦ L? ¦ What is a trace table for? ¦ To follow an algorithm by hand. It shows the value of each variable and the output after each step, so that you can find errors.
# cs:4.4.1.3
abstraction ¦ L? ¦ What are representational abstraction and abstraction by generalisation? ¦ Representational: a model that leaves out the details that are not needed.<br>By generalisation: putting things in groups by what they have in common, to make an "is a kind of" hierarchy.
# cs:4.4.1.4
infohiding ¦ L? ¦ What is information hiding? ¦ Hiding all the details of an object that are not part of its essential features. Other parts of the program use only its interface.
# cs:4.4.1.5
procabs ¦ L? ¦ What is procedural abstraction? ¦ The actual values in a calculation are removed, and what is left is a general method: a procedure that works for any values.
# cs:4.4.1.6
funcabs ¦ L? ¦ What is functional abstraction? ¦ The method of the calculation is hidden too. You only need to know the inputs and the output of the function.
# cs:4.4.1.7
dataabs ¦ L? ¦ What is data abstraction? ¦ The way that data is stored is hidden, so you can use a new type of data object without knowing how it is made. For example, a stack may be an array with a pointer.
# cs:4.4.1.8
reduction ¦ L? ¦ What is problem abstraction (reduction)? ¦ You remove details until the problem becomes one that has already been solved.
# cs:4.4.1.9
decomposition ¦ L? ¦ What is decomposition? ¦ Breaking a problem into sub-problems. Each one does a task that you can name, and it may be broken down again.
# cs:4.4.1.10
composition ¦ L? ¦ What is composition in problem solving? ¦ Putting parts together: procedures are combined into larger procedures, and data objects are combined into compound data, for example a tree.
# cs:4.4.1.11
automation ¦ L? ¦ Which four steps put a model into action (automation)? ¦ 1. Create the algorithms.<br>2. Write them as program code.<br>3. Put the model into data structures.<br>4. Run the code.
# cs:4.4.2.1
fsm ¦ L? ¦ What is a finite state machine? ¦ A model with a finite number of states. It is in one state at a time, and each input makes it move to another state or stay where it is.
accepting ¦ L? ¦ When does a finite state machine accept a string? ¦ When it is in an accepting state (drawn with a double circle) after it has read the whole string.
mealy ¦ L? ¦ What is a Mealy machine? ¦ A finite state machine with output. Each output depends on the current state and the input, so it is written on the transition as input / output.
# cs:4.4.2.2
set ¦ L? ¦ What is a set? ¦ A collection of values with no order, in which no value is repeated.
subsets ¦ L? ¦ The difference between a subset and a proper subset ¦ $A \subseteq B$: every member of $A$ is in $B$, and the sets can be equal.<br>$A \subset B$: every member of $A$ is in $B$, and $B$ has at least one other member.
countable ¦ L? ¦ What is a countably infinite set? Give an example of an infinite set that is not countable. ¦ A set whose members can be counted off with the natural numbers. The real numbers are infinite but not countable.
cardinality ¦ L? ¦ What is the cardinality of a finite set? ¦ The number of members in it
cartesian ¦ L ¦ What is the Cartesian product $A \times B$, and how many members does it have? ¦ The set of all ordered pairs $(a, b)$ with $a$ from $A$ and $b$ from $B$. It has $|A| \times |B|$ members.
setops ¦ L ¦ What are the union, the intersection and the difference $A \setminus B$ of two sets? ¦ Union: in $A$ or in $B$ or in both<br>Intersection: in both<br>Difference: in $A$ but not in $B$
# cs:4.4.2.3
regexsym ¦ L ¦ What do <code>*</code>, <code>+</code>, <code>?</code> and <code>|</code> mean in a regular expression? ¦ <code>*</code> zero or more times<br><code>+</code> one or more times<br><code>?</code> zero or one time<br><code>|</code> or
regexfsm ¦ L? ¦ How are regular expressions and finite state machines connected? ¦ They are two ways to define the same thing: a regular language. For each one there is an equivalent of the other kind.
# cs:4.4.2.4
reglang ¦ L? ¦ When is a language regular? ¦ When a regular expression can describe it. This means that a finite state machine can accept it.
# cs:4.4.3.1
whybnf ¦ L? ¦ Why can BNF describe some languages that regular expressions cannot? ¦ BNF rules can be recursive. So BNF can describe nesting and equal numbers of symbols, for example matching brackets of any depth.
bnfsymbols ¦ L? ¦ What do <code>::=</code>, <code>|</code> and <code>&lt; &gt;</code> mean in BNF? ¦ <code>::=</code> "is defined as"<br><code>|</code> "or"<br><code>&lt; &gt;</code> the name of a part that has its own rule (a non-terminal)
# cs:4.4.4.1
complexity ¦ L? ¦ How do you compare the efficiency of two algorithms? ¦ Look at how the time and the memory that they need grow with the size of the problem. This does not depend on the computer.
# cs:4.4.4.2
permutations ¦ L ¦ In how many ways can you order $n$ different objects? ¦ $n!$
functypes ¦ L ¦ Give an example of a linear, a polynomial, an exponential and a logarithmic function. ¦ Linear: $y = 2x$<br>Polynomial: $y = 2x^2$<br>Exponential: $y = 2^x$<br>Logarithmic: $y = \log_{10} x$
# cs:4.4.4.3
bigo ¦ L ¦ Put these in order, fastest first: $O(n)$, $O(2^n)$, $O(1)$, $O(n^2)$, $O(\log n)$, $O(n\log n)$. ¦ $O(1)$, $O(\log n)$, $O(n)$, $O(n\log n)$, $O(n^2)$, $O(2^n)$
bigoloops ¦ L? ¦ What are the time complexities of one loop over $n$ items, and of a loop inside a loop? ¦ One loop: $O(n)$<br>A loop inside a loop: $O(n^2)$
bigologwhy ¦ L? ¦ How do you recognise an algorithm with time complexity $O(\log n)$? ¦ Each step divides the size of the problem by the same number, for example it halves it.
# cs:4.4.4.4
limits ¦ L? ¦ Which two things limit what can be computed? ¦ The complexity of the algorithm, and the hardware (its speed and its memory).
# cs:4.4.4.5
tractable ¦ L? ¦ The difference between a tractable and an intractable problem ¦ Tractable: it has a solution that takes polynomial time or less.<br>Intractable: it can be solved, but no solution takes polynomial time or less.
heuristic ¦ L? ¦ What is a heuristic method, and when do you use one? ¦ A method that uses experience or an estimate to find a good solution in a reasonable time. The solution may not be the best one. You use it for intractable problems.
# cs:4.4.4.6
noncomputable ¦ L? ¦ What is a non-computable problem? ¦ A problem that no algorithm can solve, whatever the time or the memory.
# cs:4.4.4.7
halting ¦ L? ¦ What is the Halting problem? ¦ To decide, without running it, whether any given program will stop for a given input. No algorithm can do this for all programs.
haltingwhy ¦ L? ¦ Why is the Halting problem important? ¦ It shows that some problems cannot be solved by a computer.
# cs:4.4.5.1
turing ¦ L? ¦ The four parts of a Turing machine ¦ 1. A finite set of states, with a start state and halting states<br>2. A finite alphabet of symbols<br>3. An infinite tape divided into squares<br>4. A read-write head that moves along the tape one square at a time
transition ¦ L? ¦ What does the rule $\delta(S_1, 0) = (S_2, 1, \rightarrow)$ mean? ¦ In state $S_1$, if the head reads $0$: write $1$, move one square to the right, and go to state $S_2$.
universal ¦ L? ¦ What is a Universal Turing machine? ¦ A Turing machine that can simulate any other one. It reads a description of that machine and its data from the tape.
turingwhy ¦ L? ¦ Why are Turing machines important? ¦ They give a formal model of computation. If a Turing machine cannot solve a problem, it is not computable.
# cs:4.5.1.1
natural ¦ L ¦ Which numbers are in $\mathbb{N}$? ¦ The natural numbers: $0, 1, 2, 3, \dots$ In this course they include $0$.
# cs:4.5.1.2
integers ¦ L ¦ Which numbers are in $\mathbb{Z}$? ¦ The integers: $\dots, -2, -1, 0, 1, 2, \dots$
# cs:4.5.1.3
rationalcs ¦ L ¦ Which numbers are in $\mathbb{Q}$? ¦ The rational numbers: all numbers that can be written as a fraction of two integers. All integers are rational.
# cs:4.5.1.4
irrational ¦ L ¦ What is an irrational number? Give an example. ¦ A real number that cannot be written as a fraction of two integers, for example $\sqrt{2}$.
# cs:4.5.1.5
real ¦ L ¦ Which numbers are in $\mathbb{R}$? ¦ The real numbers: all the rational and all the irrational numbers.
# cs:4.5.1.6
ordinal ¦ L? ¦ What are ordinal numbers for? ¦ They give the position of an object in an ordered list: 1st, 2nd, 3rd.
# cs:4.5.1.7
counting ¦ L? ¦ Which numbers do you use to count, and which to measure? ¦ Count: natural numbers<br>Measure: real numbers
# cs:4.5.2.1
hexwhy ¦ L? ¦ Why do programmers use hexadecimal in place of binary? ¦ It is shorter, so it is easier to read and to write without mistakes. One hexadecimal digit is exactly four bits, so it is easy to convert. It does not save memory.
hexdigits ¦ L ¦ What are the hexadecimal digits A to F in decimal and in binary? ¦ $\text{A} = 10 = 1010_2$<br>$\text{B} = 11 = 1011_2$<br>$\text{C} = 12 = 1100_2$<br>$\text{D} = 13 = 1101_2$<br>$\text{E} = 14 = 1110_2$<br>$\text{F} = 15 = 1111_2$
# cs:4.5.3.1
bitbyte ¦ L ¦ What are a bit and a byte? ¦ A bit is the smallest unit of information: $0$ or $1$.<br>A byte is a group of $8$ bits.
nbits ¦ L ¦ How many different values can you represent with $n$ bits? ¦ $2^n$
# cs:4.5.3.2
binprefix ¦ L ¦ The binary prefixes Ki, Mi, Gi and Ti ¦ kibi: $2^{10}$<br>mebi: $2^{20}$<br>gibi: $2^{30}$<br>tebi: $2^{40}$
decprefix ¦ L ¦ The decimal prefixes k, M, G and T ¦ kilo: $10^3$<br>mega: $10^6$<br>giga: $10^9$<br>tera: $10^{12}$
# cs:4.5.4.1
unsigned ¦ L ¦ The smallest and the largest value in unsigned binary with $n$ bits ¦ Smallest: $0$<br>Largest: $2^n - 1$
# cs:4.5.4.2
binadd ¦ L ¦ In binary addition, what are $1 + 1$ and $1 + 1 + 1$? ¦ $1 + 1 = 10_2$: write $0$, carry $1$.<br>$1 + 1 + 1 = 11_2$: write $1$, carry $1$.
# cs:4.5.4.3
twosrange ¦ L ¦ The range of two's complement with $n$ bits ¦ $-2^{n-1}$ to $2^{n-1} - 1$
twosneg ¦ L ¦ How do you change the sign of a number in two's complement? ¦ Change every bit to the other value, then add $1$.
twossub ¦ L ¦ How do you work out $A - B$ in two's complement? ¦ Find the two's complement of $B$ and add it to $A$. Ignore a carry out of the last bit.
twosmsb ¦ L ¦ What is the place value of the most significant bit in two's complement with $n$ bits? ¦ $-2^{n-1}$
# cs:4.5.4.4
fixedfloat ¦ L? ¦ The difference between fixed point and floating point ¦ Fixed point: the binary point is always in the same place.<br>Floating point: there is a mantissa and an exponent, and the exponent says how far the point moves.
floatvalue ¦ L ¦ The value of a floating point number with mantissa $m$ and exponent $e$ ¦ $m \times 2^e$
# cs:4.5.4.5
rounding ¦ L? ¦ Why can $0.1$ not be stored exactly in binary? ¦ It would need an infinite number of binary places, because it is not a sum of powers of $2$. It has to be rounded.
# cs:4.5.4.6
errors ¦ L ¦ The absolute error and the relative error ¦ $\text{absolute error} = |\text{actual value} - \text{stored value}|$<br>$\text{relative error} = \frac{\text{absolute error}}{\text{actual value}}$
# cs:4.5.4.7
rangeprec ¦ L? ¦ What do you get from more bits in the mantissa, and from more bits in the exponent? ¦ Mantissa: more precision<br>Exponent: a larger range
fixedvsfloat ¦ L? ¦ Give one advantage of floating point and one advantage of fixed point, with the same number of bits. ¦ Floating point: a much larger range of values<br>Fixed point: faster calculations, because there is no exponent to deal with. The gap between values is also always the same.
# cs:4.5.4.8
normalise ¦ L? ¦ Why are floating point numbers normalised? ¦ 1. To get the most precision from the bits in the mantissa<br>2. So that each number has only one representation
normalised ¦ L ¦ How do you see that a floating point number is normalised? ¦ The first two bits of the mantissa are different: $0.1$ for a positive number and $1.0$ for a negative number.
# cs:4.5.4.9
underflow ¦ L? ¦ The difference between underflow and overflow ¦ Underflow: the result is too close to zero to represent, so it is stored as $0$.<br>Overflow: the result is too large for the number of bits.
# cs:4.5.5.1
chardigit ¦ L ¦ The character <code>7</code> and the number $7$ are stored differently. How? ¦ The character is stored as its code: in ASCII, <code>7</code> is $55 = 0110111_2$. The number is pure binary: $111_2$.
# cs:4.5.5.2
unicode ¦ L? ¦ Why was Unicode introduced? ¦ ASCII uses $7$ bits, so it has only $128$ codes. That is not enough for the characters of all languages. Unicode has many more codes, so computers can share text in any language.
# cs:4.5.5.3
parity ¦ L? ¦ How does an even parity bit work, and what is its limit? ¦ An extra bit makes the number of $1$s even. The receiver counts them, and an odd number shows an error. It does not find two changed bits, and it cannot correct an error.
majority ¦ L? ¦ How does majority voting work? ¦ Each bit is sent several times (an odd number, for example three). The receiver takes the value that it gets most often. This can correct an error, but much more data is sent.
checksum ¦ L? ¦ How does a checksum work? ¦ The sender calculates a value from the data and sends it too. The receiver does the same calculation. If the two values are different, there was an error, and the data is sent again.
checkdigit ¦ L? ¦ What is a check digit? ¦ An extra digit at the end of a code number that is calculated from the other digits. It finds errors, for example in a typed ISBN or a barcode.
# cs:4.5.6.1
bitpatterns ¦ L? ¦ Can you see from a bit pattern whether it is a number, a character, an image or sound? ¦ No. The same pattern can stand for any of them. The program that uses it decides how to interpret it.
# cs:4.5.6.2
analoguedigital ¦ L? ¦ The difference between analogue and digital data ¦ Analogue: continuous. It can take any value.<br>Digital: discrete. It can take only certain values.
# cs:4.5.6.3
adc ¦ L? ¦ How does an analogue to digital converter work? ¦ It measures (samples) the analogue signal at regular times. It changes each measurement to the nearest available level and stores it as a binary number.
dac ¦ L? ¦ How does a digital to analogue converter work, and where is it used most? ¦ It reads the binary values in turn and makes a voltage for each one, so the output is a continuous signal. Its most common use is to play digital sound.
# cs:4.5.6.4
bitmap ¦ L? ¦ How does a bitmap represent an image? ¦ The image is a grid of pixels. Each pixel has a binary value for its colour.
colourdepth ¦ L ¦ What is colour depth, and how many colours can it give? ¦ The number of bits that are stored for each pixel. With $n$ bits there are $2^n$ colours.
bitmapsize ¦ L ¦ The storage for a bitmap in bits, without metadata ¦ $\text{width in pixels} \times \text{height in pixels} \times \text{colour depth}$
resolution ¦ L? ¦ What is the resolution of an image? ¦ The number of pixels in a given length, for example dots per inch. It is also used for the size of the image in pixels.
metadata ¦ L? ¦ What is the metadata of a bitmap? Give two examples. ¦ Data about the image that is stored in the file, for example its width, its height and its colour depth.
# cs:4.5.6.5
vector ¦ L? ¦ How do vector graphics represent an image? ¦ The image is a list of objects such as lines and circles. For each object there are properties, for example position, size, line colour and fill colour.
# cs:4.5.6.6
vecvsbit ¦ L? ¦ Give two advantages of vector graphics and one advantage of bitmaps. ¦ Vector: you can make it larger without losing quality, and the file is usually smaller for simple images.<br>Bitmap: it can show images with a lot of detail and many colours, for example photographs.
# cs:4.5.6.7
samplerate ¦ L? ¦ What are the sampling rate and the sample resolution of digital sound? ¦ Sampling rate: the number of samples in one second, in hertz<br>Sample resolution: the number of bits for each sample
nyquist ¦ L? ¦ What does the Nyquist theorem say? ¦ To record a sound accurately, the sampling rate must be at least twice the highest frequency in the sound.
soundsize ¦ L ¦ The size of a sound recording in bits, for one channel ¦ $\text{sampling rate} \times \text{sample resolution} \times \text{time in seconds}$
# cs:4.5.6.8
midi ¦ L? ¦ What does a MIDI file store? ¦ Event messages, which are instructions and not recorded sound: for example, which note starts or stops, how loud it is and which instrument plays it.
midiwhy ¦ L? ¦ Give two advantages of MIDI compared with recorded sound. ¦ 1. The files are much smaller.<br>2. You can easily change single notes, the speed or the instrument.
# cs:4.5.6.9
lossy ¦ L? ¦ The difference between lossless and lossy compression ¦ Lossless: the original data can be rebuilt exactly.<br>Lossy: some detail is removed for good. The file is usually much smaller, but the quality is lower.
losslesswhen ¦ L? ¦ When must you use lossless compression? ¦ When every bit matters, for example for text or a program file.
rle ¦ L? ¦ How does run length encoding work? When is it a bad choice? ¦ It replaces a run of equal values by one value and the length of the run. It is a bad choice when there are few runs, because the file can become larger.
dictcomp ¦ L? ¦ How does dictionary-based compression work? ¦ Patterns that repeat are stored once in a dictionary. In the data, each one is replaced by a shorter code. The dictionary must be stored with the data.
# cs:4.5.6.10
encryption ¦ L? ¦ What is encryption? Define plaintext, ciphertext and cipher. ¦ Encryption changes data so that only someone with the key can understand it.<br>Plaintext: the message before encryption<br>Ciphertext: the message after encryption<br>Cipher: the method
caesar ¦ L? ¦ How does a Caesar cipher work, and why is it easy to break? ¦ Each letter moves the same number of places in the alphabet. There are only $25$ useful keys, so you can try them all. Letter frequencies also stay the same.
vernam ¦ L? ¦ Three conditions on the key that give a Vernam cipher perfect security ¦ 1. It is at least as long as the message.<br>2. It is truly random.<br>3. It is used once only, and it stays secret.
vernamxor ¦ L ¦ Which operation does a Vernam cipher use to encrypt and to decrypt? ¦ XOR of each bit of the message with the same bit of the key. The same operation decrypts it:<br>$(P \oplus K) \oplus K = P$
compsecure ¦ L? ¦ What does "computationally secure" mean? ¦ In theory the cipher can be broken, but no known method can do it in a useful amount of time.
# cs:4.6.1.1
hwsw ¦ L? ¦ Define hardware and software. ¦ Hardware: the physical parts of a computer system<br>Software: the programs that run on the hardware
# cs:4.6.1.2
sysapp ¦ L? ¦ The difference between system software and application software ¦ System software: runs and manages the computer itself.<br>Application software: does tasks for the user that have nothing to do with running the computer.
# cs:4.6.1.3
systypes ¦ L? ¦ Four types of system software ¦ Operating systems, utility programs, libraries and translators
utility ¦ L? ¦ What is a utility program? Give two examples. ¦ System software that does one job to look after the computer, for example a virus scanner, a backup program or a compression program.
library ¦ L? ¦ What is a library? ¦ A collection of subroutines, ready to use, that many programs can call. They have been tested, so they save time.
# cs:4.6.1.4
osrole ¦ L? ¦ The two main roles of an operating system ¦ 1. To hide the complexity of the hardware from the user and from programs<br>2. To manage resources: it shares processors, memory and input/output devices between processes
# cs:4.6.2.1
lowhigh ¦ L? ¦ The difference between low-level and high-level languages ¦ Low-level (machine code and assembly language): one instruction does one processor operation, and it works on only one type of processor.<br>High-level: closer to English, and one statement becomes many machine code instructions.
assembly ¦ L? ¦ What is assembly language, and how is it connected to machine code? ¦ It uses mnemonics such as <code>ADD</code> in place of binary. Each instruction becomes one machine code instruction.
whylow ¦ L? ¦ Give two reasons to write a program in assembly language. ¦ 1. You can use the hardware and its registers directly.<br>2. The code can be faster and use less memory.
whyhigh ¦ L? ¦ Give two advantages of a high-level language compared with assembly language. ¦ 1. Programs are easier to write, read and correct.<br>2. The same source code can be translated for different processors.
imperative ¦ L? ¦ What is an imperative high-level language? ¦ A language in which the program is a sequence of commands. They say how to do the task, step by step.
# cs:4.6.3.1
translators ¦ L? ¦ What do an assembler, a compiler and an interpreter do? ¦ Assembler: changes assembly language to machine code.<br>Compiler: changes the whole high-level program to object code before it runs.<br>Interpreter: reads the high-level program one statement at a time and carries it out.
compvsint ¦ L? ¦ Give two advantages of a compiler and two advantages of an interpreter. ¦ Compiler: the program runs faster, and users need neither the source code nor the translator.<br>Interpreter: it is easier to find errors while you write, and the same source code runs on any computer that has the interpreter.
bytecode ¦ L? ¦ Why do some compilers produce bytecode, and how is it used? ¦ Bytecode is not for one type of processor. Any computer with the right virtual machine can run it. The virtual machine translates it to machine code for its own processor.
sourceobject ¦ L? ¦ The difference between source code and object code ¦ Source code: the program as the programmer wrote it<br>Object code: the machine code that the translator makes from it
# cs:4.6.4.1
nandnor ¦ L ¦ When does a NAND gate give $0$, and when does a NOR gate give $1$? ¦ NAND gives $0$ only when both inputs are $1$.<br>NOR gives $1$ only when both inputs are $0$.
halfadder ¦ L ¦ What does a half-adder do, and which gates does it use? ¦ It adds two bits.<br>Sum: $A \oplus B$ (an XOR gate)<br>Carry: $A \cdot B$ (an AND gate)
fulladder ¦ L ¦ What does a full-adder do that a half-adder does not? Write its outputs. ¦ It also adds a carry in, $C$.<br>Sum: $A \oplus B \oplus C$<br>Carry out: $A \cdot B + C \cdot (A \oplus B)$
flipflop ¦ L? ¦ What does an edge-triggered D-type flip-flop do? ¦ It stores one bit. When the clock signal changes (at the edge), it copies the input $D$ to the output $Q$ and keeps it until the next edge.
# cs:4.6.5.1
demorgan ¦ L ¦ De Morgan's laws ¦ $\overline{A + B} = \overline{A} \cdot \overline{B}$<br>$\overline{A \cdot B} = \overline{A} + \overline{B}$
boolzero ¦ L ¦ $A + 0$, $A + 1$, $A \cdot 0$ and $A \cdot 1$ ¦ $A + 0 = A$<br>$A + 1 = 1$<br>$A \cdot 0 = 0$<br>$A \cdot 1 = A$
boolself ¦ L ¦ $A + A$, $A \cdot A$, $A + \overline{A}$ and $A \cdot \overline{A}$ ¦ $A + A = A$<br>$A \cdot A = A$<br>$A + \overline{A} = 1$<br>$A \cdot \overline{A} = 0$
boolabsorb ¦ L ¦ $A + A \cdot B$ and $A \cdot (A + B)$ ¦ $A + A \cdot B = A$<br>$A \cdot (A + B) = A$
boolabsorb2 ¦ L ¦ $A + \overline{A} \cdot B$ ¦ $A + \overline{A} \cdot B = A + B$
booldist ¦ L ¦ Expand $A \cdot (B + C)$ and factorise $(A + B) \cdot (A + C)$. ¦ $A \cdot (B + C) = A \cdot B + A \cdot C$<br>$(A + B) \cdot (A + C) = A + B \cdot C$
# cs:4.7.1.1
buses ¦ L? ¦ What do the address bus, the data bus and the control bus carry? ¦ Address bus: the address of the memory location or device that is used<br>Data bus: data and instructions<br>Control bus: control signals such as read, write and clock
busdirection ¦ L? ¦ In which direction does each bus work? ¦ Address bus: one way, from the processor<br>Data bus: both ways<br>Control bus: signals go both ways between the processor and the other components
iocontroller ¦ L? ¦ What is an I/O controller for? ¦ It connects a device to the buses. It changes the signals between the device and the processor, because they work at different speeds and in different ways.
harvard ¦ L? ¦ The difference between von Neumann and Harvard architecture ¦ Von Neumann: instructions and data share one memory and one bus. Used in general-purpose computers.<br>Harvard: instructions and data have separate memories and buses, so both can be fetched at the same time. Used in embedded systems such as digital signal processors.
mainmemory ¦ L? ¦ What is addressable memory? ¦ Memory that is divided into locations. Each one has its own address, so the processor can go to it directly.
# cs:4.7.2.1
storedprogram ¦ L? ¦ What is the stored program concept? ¦ Machine code instructions are kept in main memory. A processor fetches them one after another and carries them out. It does arithmetic and logical operations.
# cs:4.7.3.1
alucu ¦ L? ¦ What do the arithmetic logic unit and the control unit do? ¦ ALU: does arithmetic and logical operations.<br>Control unit: decodes instructions, and controls and times the work of the other parts.
registers ¦ L? ¦ What do the PC, CIR, MAR and MBR hold? ¦ PC: the address of the next instruction<br>CIR: the instruction that is being decoded and executed<br>MAR: the address of the memory location to read or write<br>MBR: the data that was read from memory or that will be written to it
statusreg ¦ L? ¦ What does the status register hold? ¦ Bits (flags) that show facts about the last result, for example whether it was zero, negative or an overflow.
clock ¦ L? ¦ What does the clock of a processor do? ¦ It gives a regular signal that keeps the work of all the parts in step.
register ¦ L? ¦ What is a register? ¦ A very fast storage location inside the processor.
# cs:4.7.3.2
fetch ¦ L? ¦ The steps of the fetch stage, with registers ¦ 1. The address in the PC is copied to the MAR.<br>2. The instruction at that address goes along the data bus to the MBR.<br>3. The PC increases by $1$. This can happen at the same time as step 2.<br>4. The instruction is copied from the MBR to the CIR.
decodeexec ¦ L? ¦ What happens in the decode and the execute stages? ¦ Decode: the control unit splits the instruction in the CIR into opcode and operand, and works out what to do.<br>Execute: the operation is done. Data is fetched if it is needed, and the result goes to a register or to memory.
# cs:4.7.3.3
instrset ¦ L? ¦ What is a processor's instruction set? ¦ All the machine code instructions that this type of processor can carry out. Different types of processor have different sets.
opcode ¦ L? ¦ What are the opcode and the operand of an instruction? ¦ Opcode: which operation to do (and the addressing mode)<br>Operand: the value, the address or the register to use
opcodecount ¦ L ¦ How many different opcodes are possible with $n$ bits? ¦ $2^n$
# cs:4.7.3.4
addressing ¦ L? ¦ The difference between immediate and direct addressing ¦ Immediate: the operand is the value itself.<br>Direct: the operand is the address (in memory or a register) where the value is.
# cs:4.7.3.5
shift ¦ L ¦ What does a logical shift by one place do to an unsigned number? ¦ Left: multiplies it by $2$, if no $1$ is lost.<br>Right: divides it by $2$ and drops the remainder.
masks ¦ L ¦ Which bitwise operation sets bits to $0$, sets bits to $1$, and changes bits to the other value? ¦ AND with $0$ sets a bit to $0$.<br>OR with $1$ sets a bit to $1$.<br>XOR with $1$ changes a bit to the other value.
branch ¦ L? ¦ The difference between a conditional and an unconditional branch ¦ Unconditional: always jumps to the label.<br>Conditional: jumps only if the last comparison gave a certain result, for example equal.
# cs:4.7.3.6
interrupt ¦ L? ¦ What is an interrupt? ¦ A signal to the processor from a device or a program that something needs its attention.
isr ¦ L? ¦ What happens when there is an interrupt? ¦ 1. The processor finishes the current fetch-execute cycle and finds the interrupt.<br>2. It saves the contents of the registers on the stack.<br>3. It runs the interrupt service routine.<br>4. It puts the saved values back, and the first program continues.
volatile ¦ L? ¦ Why is the volatile environment saved during an interrupt? ¦ The interrupt service routine uses the same registers. Without the saved values, the first program could not continue correctly.
# cs:4.7.3.7
cache ¦ L? ¦ How does cache memory make a processor faster? ¦ It is a small and very fast memory in or near the processor. It keeps data and instructions that are used often, so there are fewer slow fetches from main memory.
corespeed ¦ L? ¦ How do more cores and a higher clock speed change performance? ¦ Cores: several instructions can run at the same time, if the software can be split.<br>Clock speed: more instructions are done in one second.
wordbus ¦ L? ¦ What do you get from a longer word length, a wider data bus and a wider address bus? ¦ Word length: more bits are processed in one operation.<br>Data bus: more bits move in one transfer.<br>Address bus: more memory can be used.
addrbits ¦ L ¦ How many memory locations can you address with an address bus of $n$ lines? ¦ $2^n$. One more line doubles the number.
# cs:4.7.4.1
barcode ¦ L? ¦ How does a barcode reader work? ¦ It shines light on the barcode. White parts reflect more light than black parts. A sensor turns the reflected light into an electrical signal, and this is changed to binary.
camera ¦ L? ¦ How does a digital camera take a picture? ¦ Light goes through the lens to a sensor with a grid of photodiodes. Each one makes a charge that depends on the brightness, and an ADC changes it to binary. Colour filters let each one measure red, green or blue.
laserprinter ¦ L? ¦ How does a laser printer work? ¦ 1. A laser beam draws the page on a charged drum by changing the charge where it hits.<br>2. Toner sticks to those places.<br>3. The toner goes on to the paper.<br>4. Heat and pressure fix it.
rfid ¦ L? ¦ How does a passive RFID tag work? ¦ The reader sends out radio waves. The antenna in the tag gets enough energy from them to run its chip, and it sends its data back by radio. The tag does not need to be seen.
# cs:4.7.4.2
whysecondary ¦ L? ¦ Why does a computer need secondary storage? ¦ Main memory (RAM) loses its contents when the power is off. Secondary storage keeps programs and data, and it is cheaper for each gigabyte.
harddisk ¦ L? ¦ How does a hard disk store and read data? ¦ Platters with a magnetic surface spin at high speed. An arm moves the read/write head to the right track. The head changes or detects the magnetism of small areas in a sector.
optical ¦ L? ¦ How does an optical disk store and read data? ¦ A laser shines on a spiral track with pits and lands. The reflected light changes where a pit starts or ends. A sensor detects these changes and they become binary.
ssd ¦ L? ¦ How does a solid-state disk store data? ¦ NAND flash memory cells with floating gate transistors trap electric charge. A controller manages pages and blocks. A page must be erased before it is written again, but only a whole block can be erased.
ssdvshdd ¦ L? ¦ Give two advantages of a solid-state disk and one advantage of a hard disk. ¦ SSD: faster access with less delay, and no moving parts, so it is quiet and hard to damage.<br>Hard disk: lower cost for each gigabyte.
# cs:4.8.1
scale ¦ L? ¦ Why does the scale of software matter for its effects on people? ¦ One program can be used all over the world. So a few developers can do a lot of good, but also cause great harm.
lawdigital ¦ L? ¦ Give two reasons why it is hard to make laws for the digital world. ¦ 1. Technology changes faster than laws.<br>2. Data and companies cross borders, but laws are different in each country.
algvalues ¦ L? ¦ How can an algorithm contain moral values? ¦ Its developers choose the data, the rules and what counts as a good result. Their choices can treat some groups of people unfairly.
# cs:4.9.1.1
serialparallel ¦ L? ¦ The difference between serial and parallel transmission ¦ Serial: bits are sent one after another along one line.<br>Parallel: several bits are sent at the same time along several lines.
whyserial ¦ L? ¦ Give two advantages of serial transmission compared with parallel. ¦ 1. There is no skew (bits that arrive at different times) and less crosstalk, so it works over long distances and at high speeds.<br>2. It needs fewer wires, so it costs less.
syncasync ¦ L? ¦ The difference between synchronous and asynchronous transmission ¦ Synchronous: sender and receiver share a clock signal, and data is sent in a continuous stream.<br>Asynchronous: there is no shared clock, and each character has a start bit and a stop bit.
startstop ¦ L? ¦ What are the start bit and the stop bit for? ¦ Start bit: tells the receiver that data is coming, so that it starts its clock in step.<br>Stop bit: gives the receiver time to get ready for the next start bit.
# cs:4.9.1.2
baudbit ¦ L? ¦ The difference between baud rate and bit rate ¦ Baud rate: the number of signal changes in one second<br>Bit rate: the number of bits sent in one second
bitratecalc ¦ L ¦ The bit rate from the baud rate ¦ $\text{bit rate} = \text{baud rate} \times \text{bits per signal change}$
bandlatency ¦ L? ¦ What are bandwidth and latency? ¦ Bandwidth: the range of frequencies that a medium can carry. The bit rate is directly proportional to it.<br>Latency: the delay between the start of an action and its effect, for example until the first data arrives.
protocol ¦ L? ¦ What is a protocol? ¦ A set of rules for communication between devices
# cs:4.9.2.1
startopology ¦ L? ¦ What is a physical star topology? Give one advantage. ¦ Each device has its own cable to a central switch or hub.<br>Advantage: if one cable breaks, the other devices still work.
logicalbus ¦ L? ¦ How can a network be a physical star but a logical bus? ¦ The cables go to a central device, but it uses a bus protocol: the data is sent to all the devices, as if they were on one shared cable.
# cs:4.9.2.2
p2pcs ¦ L? ¦ The difference between peer-to-peer and client-server networks ¦ Peer-to-peer: all computers have the same status and share their files directly.<br>Client-server: clients ask one or more servers for services such as files or email.
p2pwhen ¦ L? ¦ When is a client-server network better, and when is peer-to-peer better? ¦ Client-server: in a school or a company, because security, accounts and backups are managed in one place.<br>Peer-to-peer: at home with a few computers, because it is cheap and easy to set up.
# cs:4.9.2.3
csmaca ¦ L? ¦ How does CSMA/CA work without RTS/CTS? ¦ The device listens to the channel. If it is busy, the device waits for a random time and listens again. If it is free, it sends the data and waits for an acknowledgement. If none comes, it sends again.
rtscts ¦ L? ¦ What does RTS/CTS add to CSMA/CA? ¦ When the channel is free, the device sends a Request to Send. It sends its data only when the access point answers with Clear to Send. Other devices see this and wait, also if they cannot hear the sender.
wifisecure ¦ L? ¦ Three ways to make a wireless network more secure ¦ 1. Strong encryption with WPA or WPA2<br>2. Do not broadcast the SSID<br>3. A list of allowed MAC addresses
ssid ¦ L? ¦ What is an SSID? ¦ The name of a wireless network. A device uses it to connect to the right network.
wifiparts ¦ L? ¦ Which two components do you need for a wireless network? ¦ A wireless network adapter in each device, and a wireless access point
# cs:4.9.3.1
packetswitch ¦ L? ¦ How does packet switching work? ¦ A message is split into packets. Each packet can take its own route through the routers. The receiver uses the sequence numbers to put them back in order.
packet ¦ L? ¦ The main parts of a packet ¦ Source address, destination address, sequence number, the data (payload), a checksum, and a limit on the number of hops (time to live)
router ¦ L? ¦ What does a router do? ¦ It connects networks. It reads the destination IP address of each packet and uses its routing table to send it along the best route.
gateway ¦ L? ¦ What does a gateway do? ¦ It connects networks that use different protocols. It removes the packet's header and adds one for the other protocol.
url ¦ L? ¦ What are a URL and a fully qualified domain name? ¦ URL: the full address of a resource, with protocol, domain name and path<br>Fully qualified domain name: the exact name of one host, for example <code>www.example.com</code>
dns ¦ L? ¦ What does the Domain Name System do? ¦ It changes a domain name to its IP address. If one DNS server does not know the name, it asks another one. The servers are arranged in a hierarchy.
registry ¦ L? ¦ Why do we need Internet registries? ¦ They give out blocks of IP addresses and keep records of who has them, so that every public address is unique.
# cs:4.9.3.2
firewall ¦ L? ¦ Three ways in which a firewall works ¦ Packet filtering: checks the addresses and ports in each packet header.<br>Stateful inspection: also checks if the packet belongs to an open connection.<br>Proxy server: stands between the two networks, so that they have no direct contact.
symasym ¦ L? ¦ The difference between symmetric and asymmetric encryption ¦ Symmetric: the same key encrypts and decrypts, so it must be shared secretly.<br>Asymmetric: there is a pair of keys. What one key encrypts, only the other can decrypt.
sendsecret ¦ L? ¦ A wants to send a secret message to B with asymmetric encryption. Which keys are used? ¦ A encrypts it with B's public key. Only B can decrypt it, with B's private key.
keyexchange ¦ L? ¦ Why is asymmetric encryption often used only at the start of a connection? ¦ It is used to send a symmetric key safely. After that, symmetric encryption is used because it is much faster.
signature ¦ L? ¦ How is a digital signature made and checked? ¦ 1. The sender makes a hash of the message and encrypts it with their own private key.<br>2. The receiver decrypts it with the sender's public key.<br>3. The receiver makes a hash of the message. If both are equal, the message is from the sender and has not changed.
certificate ¦ L? ¦ What is a digital certificate? ¦ A document from a certificate authority that proves who owns a public key. It contains the owner's name and public key, an expiry date and the authority's digital signature.
malware ¦ L? ¦ The difference between a virus, a worm and a trojan ¦ Virus: joins itself to a file and spreads when that file is opened.<br>Worm: spreads by itself through a network and does not need a user.<br>Trojan: looks like useful software, so the user installs it.
stopmalware ¦ L? ¦ Three ways to protect a system from malware ¦ 1. Better code, for example checks that prevent a buffer overflow<br>2. Monitoring, for example of the traffic on the network<br>3. Protection: antivirus software, updates and limited user rights
# cs:4.9.4.1
tcpstack ¦ L? ¦ The four layers of the TCP/IP stack and what each one does ¦ Application: uses the right protocol for the program, for example HTTP.<br>Transport: makes the connection, splits the data into packets and adds port numbers.<br>Network: adds the source and destination IP addresses.<br>Link: adds the MAC addresses and works with the hardware.
socket ¦ L? ¦ What is a socket? ¦ An IP address together with a port number. It identifies one process on one host.
mac ¦ L? ¦ What is a MAC address for? ¦ It identifies one network adapter. The link layer uses it to send data to the right device on the same network.
ports ¦ L? ¦ The difference between well-known ports and client ports ¦ Well-known ports: fixed numbers from $0$ to $1023$ for standard server programs, for example $80$ for HTTP<br>Client ports: higher numbers that a client uses for a short time, so that the server knows where to answer
# cs:4.9.4.2
portnumbers ¦ L? ¦ The well-known ports of HTTP, HTTPS, SSH, SMTP, POP3 and FTP ¦ HTTP $80$, HTTPS $443$, SSH $22$, SMTP $25$, POP3 $110$, FTP $20$ and $21$
mailprotocols ¦ L? ¦ What do SMTP and POP3 do? ¦ SMTP: sends email to a server, and from server to server.<br>POP3: gets email from the server to the user's computer.
ssh ¦ L? ¦ What is SSH used for? ¦ To log in to a remote computer over an encrypted connection and run commands there
httpsdef ¦ L? ¦ The difference between HTTP and HTTPS ¦ Both transfer web pages. HTTPS also encrypts the data, and it uses a certificate to check the server.
ftp ¦ L? ¦ What is FTP, and what is anonymous access? ¦ A protocol to transfer files between a client and a server. With anonymous access you do not need your own account. Without it, you need a user name and a password.
webbrowser ¦ L? ¦ What do a web server and a web browser do? ¦ Web server: sends web pages as text (HTML) and other files when a client asks.<br>Web browser: asks for the page and its resources, then uses them to draw the page on the screen.
# cs:4.9.4.3
ipparts ¦ L? ¦ The two parts of an IP address ¦ The network identifier and the host identifier
# cs:4.9.4.4
subnetmask ¦ L ¦ How do you use a subnet mask to find the network identifier? ¦ Do a bitwise AND of the IP address and the subnet mask.
hostscount ¦ L ¦ How many hosts can a subnet have with $n$ bits for the host identifier? ¦ $2^n - 2$. All $0$s is the network itself, and all $1$s is the broadcast address.
# cs:4.9.4.5
ipv6 ¦ L ¦ Why was IPv6 introduced, and how long are the addresses? ¦ There are not enough IPv4 addresses for all devices.<br>IPv4: $32$ bits, so $2^{32}$ addresses<br>IPv6: $128$ bits, so $2^{128}$ addresses
# cs:4.9.4.6
publicprivate ¦ L? ¦ The difference between a public (routable) and a private (non-routable) IP address ¦ Public: unique in the whole Internet, and routers send packets to it.<br>Private: used only inside a local network. Different networks can use the same one, for example <code>192.168.0.1</code>.
# cs:4.9.4.7
dhcp ¦ L? ¦ What does DHCP do, and why is it useful? ¦ It gives each device an IP address and other settings when it joins the network. The address comes from a pool and can be used again later. Nobody has to set it by hand, so two devices do not get the same one.
# cs:4.9.4.8
nat ¦ L? ¦ What does Network Address Translation do? ¦ The router changes the private IP address in a packet to its own public address, and keeps a table to send the answers back to the right device. So many devices can share one public address.
# cs:4.9.4.9
portforward ¦ L? ¦ What is port forwarding, and when do you need it? ¦ The router sends all packets that arrive at a certain port to one device with a private IP address. You need it when a server inside the local network must be reached from the Internet.
# cs:4.9.4.10
websocket ¦ L? ¦ What does the WebSocket protocol give you? ¦ A connection between browser and server over TCP that stays open. Both sides can send data at any time (full duplex). It is good for chat and online games.
crudrest ¦ L? ¦ Match CRUD with the HTTP methods and with SQL. ¦ Create: POST, <code>INSERT</code><br>Retrieve: GET, <code>SELECT</code><br>Update: PUT, <code>UPDATE</code><br>Delete: DELETE, <code>DELETE</code>
jsonxml ¦ L? ¦ Give three advantages of JSON compared with XML. ¦ 1. Easier for people to read<br>2. More compact<br>3. Easier and quicker for a computer to parse
restapi ¦ L? ¦ How does a web application use a REST API? ¦ JavaScript in the browser sends HTTP requests to an API on the server. The API works with the database and sends the data back as JSON or XML.
# cs:4.9.4.11
thinthick ¦ L? ¦ The difference between thin-client and thick-client computing ¦ Thin: the server does most of the processing and storage, so clients can be simple and cheap.<br>Thick: the client does most of the processing and storage itself.
thinpros ¦ L? ¦ Give one advantage and one disadvantage of thin-client computing. ¦ Advantage: software and security are managed in one place, on the server.<br>Disadvantage: it needs a powerful server and a good network. If they fail, nobody can work.
# cs:4.10.1
entity ¦ L? ¦ What are an entity, an attribute and an entity identifier? ¦ Entity: a thing that you store data about<br>Attribute: a property of the entity<br>Entity identifier: the attribute or attributes that identify one instance
relationships ¦ L? ¦ The three degrees of a relationship between entities ¦ One-to-one, one-to-many and many-to-many
linktable ¦ L? ¦ How do you put a many-to-many relationship into a relational database? ¦ Add a third table (a link table) that contains the primary keys of both tables as foreign keys. This gives two one-to-many relationships.
# cs:4.10.2
relationaldb ¦ L? ¦ What is a relational database? ¦ A database that stores data in tables (relations). The tables are linked by attributes that they have in common.
primarykey ¦ L? ¦ What is a primary key, and what is a composite primary key? ¦ Primary key: an attribute that identifies each record uniquely<br>Composite primary key: two or more attributes that together identify each record uniquely
foreignkey ¦ L? ¦ What is a foreign key? ¦ An attribute in one table that is the primary key of another table. It links the two tables.
# cs:4.10.3
nf3 ¦ L? ¦ When is a table in third normal form? ¦ Every non-key attribute depends on the key, the whole key, and nothing but the key. There are also no repeating groups, and each value is atomic.
nf12 ¦ L? ¦ What do first and second normal form need? ¦ First: atomic values and no repeating groups.<br>Second: first normal form, and no attribute depends on only a part of a composite key.
whynormal ¦ L? ¦ Why are databases normalised? ¦ Data is not stored more than once without need. This saves space, prevents data that does not agree, and avoids problems when you insert, change or delete records.
# cs:4.10.4
sqlselect ¦ L? ¦ The parts of an SQL query, in order ¦ <code>SELECT</code> fields<br><code>FROM</code> tables<br><code>WHERE</code> conditions<br><code>ORDER BY</code> field <code>ASC</code> or <code>DESC</code>
sqlinsert ¦ L? ¦ The SQL to add a record ¦ <code>INSERT INTO</code> table (field1, field2)<br><code>VALUES</code> (value1, value2)
sqlupdate ¦ L? ¦ The SQL to change records ¦ <code>UPDATE</code> table<br><code>SET</code> field = value<br><code>WHERE</code> condition
sqldelete ¦ L? ¦ The SQL to delete records ¦ <code>DELETE FROM</code> table<br><code>WHERE</code> condition<br>Without <code>WHERE</code>, every record is deleted.
sqlcreate ¦ L? ¦ The SQL to make a table with a primary key ¦ <code>CREATE TABLE</code> Pupil (<br>PupilID <code>INT PRIMARY KEY</code>,<br>Surname <code>VARCHAR(30)</code>,<br>Born <code>DATE</code><br>)
sqljoin ¦ L? ¦ How do you get data from two tables with SQL? ¦ Name both tables after <code>FROM</code>, and join them in <code>WHERE</code> with the foreign key and the primary key, for example <code>Loan.PupilID = Pupil.PupilID</code>.
# cs:4.10.5
concurrent ¦ L? ¦ Which problem can happen when two clients edit the same record at the same time? ¦ One update is lost: the second client saves its version over the change of the first one.
locks ¦ L? ¦ Four ways to control concurrent access to a database ¦ Record locks, serialisation, timestamp ordering and commitment ordering
recordlock ¦ L? ¦ How does a record lock work, and what is deadlock? ¦ While one client edits a record, other clients cannot change it.<br>Deadlock: two clients each wait for a record that the other one has locked, so neither can continue.
timestamp ¦ L? ¦ How does timestamp ordering work? ¦ Each transaction gets a timestamp when it starts. The database keeps the last read and write time of each record, and uses them to stop an update that would be lost.
# cs:4.11.1
threev ¦ L? ¦ The three Vs of Big Data ¦ Volume: too much data for one server<br>Velocity: the data arrives very fast and needs a quick answer<br>Variety: data in many forms, structured and unstructured
bigrelational ¦ L? ¦ Why are relational databases not suitable for Big Data? ¦ The data does not fit into rows and columns, and relational databases do not work well across many servers.
bigfunctional ¦ L? ¦ Three features of functional programming that help with distributed processing ¦ 1. Data cannot be changed (immutable data structures).<br>2. There is no state, so functions have no side effects.<br>3. Higher-order functions such as map can run on many servers at once.
factbased ¦ L? ¦ What is a fact-based model? ¦ Each fact holds a single piece of information and is never changed. New facts are added with a timestamp.
graphschema ¦ L? ¦ What do nodes, edges and properties show in a graph schema? ¦ Nodes: the entities<br>Edges: the relationships between them<br>Properties: details about a node
# cs:4.12.1.1
functype ¦ L? ¦ What does $f: A \to B$ mean? ¦ $f$ is a function with inputs from $A$ (the domain, or argument type) and results in $B$ (the co-domain, or result type).
codomain ¦ L? ¦ Must every member of the co-domain be an output of the function? ¦ No. The outputs are chosen from the co-domain, but some members may never be used.
# cs:4.12.1.2
firstclass ¦ L? ¦ What can you do with a first-class object? ¦ Use it in an expression, assign it to a variable, pass it as an argument, and return it from a function. In functional programming, functions are first-class objects.
# cs:4.12.1.3
funcapp ¦ L? ¦ What is function application? ¦ Giving inputs to a function. For example, <code>add(3, 4)</code> applies the function <code>add</code> to $3$ and $4$.
# cs:4.12.1.4
partial ¦ L? ¦ What is partial function application? ¦ You give a function only some of its arguments. The result is a new function that takes the others. For example, <code>add 4</code> is a function that adds $4$.
partialtype ¦ L? ¦ Write the type of <code>add</code> for two integers so that it shows partial application. ¦ integer $\to$ (integer $\to$ integer)
# cs:4.12.1.5
composefn ¦ L ¦ $f: A \to B$ and $g: B \to C$. What does $g \circ f$ do, and what is its type? ¦ Do $f$ first, then $g$ on the result: $(g \circ f)(x) = g(f(x))$<br>Type: $A \to C$
# cs:4.12.2.1
higherorder ¦ L? ¦ What is a higher-order function? ¦ A function that takes a function as an argument, or returns a function, or both.
mapfilter ¦ L? ¦ What do map, filter and fold (reduce) do? ¦ Map: applies a function to every item of a list and returns the list of results.<br>Filter: returns a list of only the items that meet a condition.<br>Fold: combines all the items into one value.
mapex ¦ L ¦ What are <code>map (*2) [1,2,3]</code>, <code>filter (&gt;1) [1,2,3]</code> and <code>foldl (+) 0 [1,2,3]</code>? ¦ <code>[2,4,6]</code><br><code>[2,3]</code><br><code>6</code>
# cs:4.12.3.1
headtail ¦ L ¦ What are the head and the tail of <code>[4, 3, 5]</code>? ¦ Head: <code>4</code>, an item<br>Tail: <code>[3, 5]</code>, a list
prependappend ¦ L? ¦ The difference between prepend and append ¦ Prepend: adds an item to the start of a list.<br>Append: adds an item to the end of a list.
# cs:4.13.1.1
analysis ¦ L? ¦ What happens in the analysis stage? ¦ The problem is defined, the requirements are found together with the users, and a data model is made.
# cs:4.13.1.2
design ¦ L? ¦ What do you plan in the design stage? ¦ The data structures, the algorithms, the modules of the program and the user interface
# cs:4.13.1.3
implementation ¦ L? ¦ What happens in the implementation stage? What does "critical path first" mean? ¦ The design becomes code and data structures.<br>Critical path first: the parts that the system cannot work without are made first.
# cs:4.13.1.4
testdata ¦ L? ¦ What are normal, boundary and erroneous test data? ¦ Normal: typical data that should be accepted<br>Boundary: data at the limits and just outside them<br>Erroneous: data that should be rejected
acceptance ¦ L? ¦ What is acceptance testing? ¦ The intended users test the system to check that it meets the specification.
# cs:4.13.1.5
evaluation ¦ L? ¦ Give four criteria for evaluating a system. ¦ It meets the requirements, it is reliable, it is easy to use, and it is easy to maintain. Its speed also counts.
`;
