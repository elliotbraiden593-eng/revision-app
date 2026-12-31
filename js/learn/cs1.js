// "Learn it" pages for Computer Science: programming, data structures, algorithms, theory of computation and problem solving. How a page is written is explained in js/core/learn.js.
export default String.raw`
# cs:4.1.1.1 ¦ cs4_1_1_1-choose
A data type tells the computer what kind of value a variable holds. It decides which values are allowed, how much memory is used and which operations make sense.
- Integer (<code>int</code>): a whole number, such as a number of pupils.
- Real (<code>double</code>): a number with a fractional part, such as a mass.
- Boolean (<code>bool</code>): only true or false.
- Character (<code>char</code>): one symbol. String (<code>string</code>): a sequence of characters.
- Array: many values of the same type. Record (<code>struct</code>): different fields that belong together.
- Pointer or reference: the memory address where an object is stored.
You can also build your own types from these. An example is a record <code>Book</code> with a string for the title and an integer for the pages. This is called a user-defined data type.
! A phone number is a string, not an integer. You never calculate with it, and an integer would lose the first 0.

# cs:4.1.1.2 ¦ cs4_1_1_2-forloop ¦ 11p5ci5
Every imperative program is built from three structures.
- Sequence: statements run one after another.
- Selection: a condition decides which statements run (<code>if</code>, <code>else</code>, <code>switch</code>).
- Iteration: statements are repeated (<code>for</code>, <code>while</code>).
Iteration is definite if the number of repeats is known before the loop starts, for example <code>for (int i = 0; i &lt; 10; i++)</code>. It is indefinite if it depends on a condition, for example <code>while (guess != secret)</code>.
You can put one structure inside another. This is called nesting. If an outer loop runs $4$ times and an inner loop $3$ times, the inside runs $4 \times 3 = 12$ times.
How to trace a loop:
1. Make a table with one column for each variable.
2. Check the condition. If it is true, do the lines inside one by one, and write each new value.
3. Go back to the condition.
! <code>i &lt;= 8</code> still runs for $8$. <code>i &lt; 8</code> stops after $7$.
~ <code>total</code> starts with $2$. The loop runs for $i = 2, 3, \ldots, 10$. That is $10 - 2 + 1 = 9$ times.
~ $i = 2$ is even, so add $i$: $2 + 2 = 4$.
~ $i = 3$ is odd, so add $1$: $4 + 1 = 5$.
~ $i = 4$ is even: $5 + 4 = 9$. $i = 5$ is odd: $9 + 1 = 10$.
~ $i = 6$: $10 + 6 = 16$. $i = 7$: $16 + 1 = 17$.
~ $i = 8$: $17 + 8 = 25$. $i = 9$: $25 + 1 = 26$.
~ $i = 10$: $26 + 10 = 36$. After that $i = 11$, the condition is false and the loop stops. The output is $36$.

# cs:4.1.1.3 ¦ cs4_1_1_3-divmod
You know $+$, $-$ and $\times$. Programming adds a few that need care.
- Integer division gives only the whole part: $17$ DIV $5 = 3$. In C#, <code>17 / 5</code> does this when both numbers are integers.
- Modulo gives the remainder: $17$ MOD $5 = 2$. In C# this is <code>17 % 5</code>.
- Real division keeps the fraction: <code>17.0 / 5</code> is $3.4$.
- Rounding goes to the nearest value. Truncating just cuts off the digits.
MOD is very useful. A number is even if <code>n % 2 == 0</code>. <code>n % 10</code> gives the last digit of a positive number, and <code>n / 10</code> removes it.
To split $200$ minutes: $200$ DIV $60 = 3$ hours, and $200$ MOD $60 = 20$ minutes.
! In C#, <code>5 / 2</code> is $2$, not $2.5$. Write <code>5.0 / 2</code> for the exact answer.

# cs:4.1.1.4 ¦ cs4_1_1_4-evaluate ¦ 1camcr5
Relational operators compare two values. The result is always true or false, so you can use it as a condition.
- Equal to: <code>==</code>, and not equal to: <code>!=</code>
- Less than: <code>&lt;</code>, and greater than: <code>&gt;</code>
- Less than or equal to: <code>&lt;=</code>, and greater than or equal to: <code>&gt;=</code>
For a range you need two comparisons joined with AND. "From $8$ up to, but not including, $20$" is <code>age &gt;= 8 &amp;&amp; age &lt; 20</code>.
Characters are compared by their codes, so <code>'A' &lt; 'B'</code> is true.
To choose the right operator, test the value at the border. Ask: should exactly $8$ be allowed?
! One <code>=</code> gives a value to a variable. Two, <code>==</code>, compare.
~ Put the values into each comparison: $a = 1$ and $b = 10$.
~ <code>a &lt;= b</code> asks "is $1$ less than or equal to $10$?" Yes, so it is true.
~ <code>a == b</code> asks "is $1$ equal to $10$?" No, so it is false.
~ <code>a &lt; b</code> asks "is $1$ less than $10$?" Yes, so it is true.

# cs:4.1.1.5 ¦ cs4_1_1_5-evaluate ¦ 1m9777x
Boolean operators join conditions.
- NOT (<code>!</code>): turns true into false, and false into true.
- AND (<code>&amp;&amp;</code>): true only if both sides are true.
- OR (<code>||</code>): true if at least one side is true.
- XOR (<code>^</code>): true if exactly one side is true.
1. Replace each comparison by true or false.
2. Work out the brackets first, then NOT, then AND, then OR.
De Morgan's laws help with NOT in front of a bracket. NOT (A AND B) is the same as (NOT A) OR (NOT B). NOT (A OR B) is the same as (NOT A) AND (NOT B). So the opposite of <code>x &lt; 2 &amp;&amp; y &gt; 15</code> is <code>x &gt;= 2 || y &lt;= 15</code>.
! The opposite of <code>&lt;</code> is <code>&gt;=</code>, not <code>&gt;</code>.
~ Write down the values: <code>a</code> is true, <code>b</code> is false, <code>c</code> is true.
~ <code>(a || b) &amp;&amp; !c</code>: the bracket is true, because one side is true. <code>!c</code> is false. True AND false is false.
~ <code>a &amp;&amp; !b</code>: <code>a</code> is true and <code>!b</code> is true. True AND true is true.
~ <code>!a || !b</code>: <code>!a</code> is false and <code>!b</code> is true. False OR true is true.

# cs:4.1.1.6 ¦ cs4_1_1_6-which
A variable is a named place in memory. Its value can change while the program runs. A constant also has a name, but its value is set once and cannot change.
Use a constant for a value that stays the same for the whole run, for example <code>const double VatRate = 0.2;</code>. Use a variable for a value that changes, for example a score.
Named constants have three advantages:
- The name explains the number, so the code is easier to read.
- If the value has to be changed, you change one line only.
- The program cannot change it by accident.
Give every variable and constant a meaningful name: <code>numberOfLives</code> tells you more than <code>n</code>.
! After <code>a = b; b = a;</code> both have the same value. To swap two variables you need a third one: <code>t = a; a = b; b = t;</code>

# cs:4.1.1.7 ¦ cs4_1_1_7-substring ¦ xkbgwv
A string is a sequence of characters. Each character has a position, and the first position is $0$.
- Length: <code>s.Length</code>
- One character: <code>s[2]</code> is the third character.
- Position: <code>s.IndexOf('a')</code> gives the first place of <code>a</code>, or $-1$ if there is none.
- Substring: <code>s.Substring(2, 3)</code> starts at position $2$ and takes $3$ characters.
- Concatenation: <code>"rain" + "bow"</code> is <code>"rainbow"</code>.
Every character has a code. <code>(int)'A'</code> is $65$, and <code>(char)66</code> is <code>'B'</code>.
You often have to convert. <code>int.Parse("12")</code> gives the integer $12$, and <code>12.ToString()</code> gives the string <code>"12"</code>. There are also conversions between strings and real numbers, and between strings and dates.
! <code>"7" + 6</code> is the string <code>"76"</code>, not $13$. Convert the string first.
~ Number the letters from $0$: k $0$, e $1$, y $2$, b $3$, o $4$, a $5$, r $6$, d $7$.
~ There are $8$ letters, so <code>Length</code> is $8$.
~ <code>Substring(4, 3)</code> begins at position $4$ and takes $3$ letters: o, a, r. The output is oar.
~ <code>IndexOf('b')</code> is the position of b, which is $3$.
~ <code>word[word.Length - 1]</code> is the letter at position $8 - 1 = 7$, the last one: d.

# cs:4.1.1.8 ¦ cs4_1_1_8-range
Games and simulations need random numbers. In C# you make a <code>Random</code> object once, and then ask it for numbers.
<pre class="code">Random rnd = new Random();⏎int dice = rnd.Next(1, 7);</pre>
<code>rnd.Next(a, b)</code> gives an integer that is at least $a$ and less than $b$. So the example gives $1$ to $6$. The number of possible values is $b - a$.
You can do more with the result: <code>rnd.Next(0, 5) * 10</code> gives $0$, $10$, $20$, $30$ or $40$.
A computer works these numbers out with an algorithm from a start value, the seed. The same seed gives the same sequence. So they are called pseudorandom: they look random, but they are not truly random.
! The upper limit is not included. For $1$ to $100$ you need <code>rnd.Next(1, 101)</code>.

# cs:4.1.1.9 ¦ cs4_1_1_9-trace ¦ 1t3oqzm
An exception is an error that happens while the program runs, for example dividing by zero, opening a file that does not exist, or changing "abc" into an integer. If nothing deals with it, the program crashes.
Exception handling lets the program react:
<pre class="code">try⏎{⏎    n = int.Parse(input);⏎}⏎catch (FormatException)⏎{⏎    n = 0;⏎}</pre>
1. The program starts the lines in <code>try</code>.
2. If an exception happens, the rest of <code>try</code> is skipped, and <code>catch</code> runs.
3. If nothing goes wrong, <code>catch</code> is skipped.
4. After that, the program carries on below.
! Lines in <code>try</code> that come after the error do not run. Lines before it have already run.
~ <code>input</code> is "x7". This is not a whole number, so <code>int.Parse</code> causes a FormatException.
~ The rest of <code>try</code> is skipped: there is no division, and "Finished" is not printed.
~ The program looks for the matching <code>catch</code>. It is the one for FormatException, so "Not a number" is printed.
~ The other <code>catch</code> is skipped, and the program carries on below it. "End" is printed.
~ So there are $2$ lines of output. The exception was handled, so the program does not stop with an error.

# cs:4.1.1.10 ¦ cs4_1_1_10-order ¦ 1626v60
A subroutine is a named block of code that does one job. You run it by writing its name, which is called calling it. When it is finished, the program goes back to the line after the call.
A function is a subroutine that returns a value. A procedure does not return one (<code>void</code> in C#).
Advantages:
- You write the code once and use it many times.
- Each one can be tested on its own.
- Several people can work on different subroutines.
- A good name makes the main program easy to read, and a mistake is corrected in one place.
To trace a program with subroutines:
1. Start at the main program, not at the first line of the page.
2. At a call, jump into the subroutine and do all of its lines.
3. Jump back to the place of the call.
! A subroutine that is only written down does nothing. It must be called.
~ Start at the main program, at the top: it prints D.
~ <code>First()</code> is called. Jump into First: it prints A.
~ First calls <code>Second()</code>. Second prints E and ends, so go back into First.
~ First prints C and ends. Go back to the main program.
~ The main program calls <code>Second()</code>, which prints E again.
~ The main program prints G. The order is D, A, E, C, E, G, and Second was called $2$ times.

# cs:4.1.1.11 ¦ cs4_1_1_11-call ¦ buk0be
Parameters pass data into a subroutine. Then the same code works for different values.
<pre class="code">void Greet(string name, int times) { ... }⏎Greet("Mia", 3);</pre>
<code>name</code> and <code>times</code> are the parameters. <code>"Mia"</code> and <code>3</code> are the arguments, the real values in the call. They are matched by their order.
There are two ways to pass data:
- By value: the subroutine gets a copy. Changes do not affect the original variable. This is usual in C# for simple types such as <code>int</code>.
- By reference: the subroutine gets the address of the original. Changes do affect it. In C# you write <code>ref</code>.
! With by value, the variable in the main program keeps its old value, even if the parameter has the same name.
~ Match the arguments with the parameters by their order: <code>name</code> is "Ela", <code>times</code> is $2$, and <code>mark</code> is <code>'#'</code>.
~ <code>line</code> starts empty. The loop runs $2$ times and adds one # each time, so <code>line</code> is ##.
~ The output is <code>line + name + line</code>, which is ##Ela##.
~ Count the characters: $2 + 3 + 2 = 7$.
~ A call is wrong if it has the wrong number of arguments, the wrong types or the wrong order.

# cs:4.1.1.12 ¦ cs4_1_1_12-returns
A function sends a value back to the place where it was called. In C# the word before the name is the type of this value.
<pre class="code">int Double(int n)⏎{⏎    return n * 2;⏎}⏎int a = Double(5) + 1;</pre>
The call <code>Double(5)</code> is replaced by its result, $10$. So <code>a</code> is $11$.
1. Put the arguments into the parameters.
2. Run the lines until you meet <code>return</code>.
3. Put the returned value in the place of the call.
<code>return</code> also ends the function at once. The lines after it do not run. This is useful when you search for something: you return as soon as you have found it.
! Returning a value is not the same as printing it. <code>Double(5);</code> on its own shows nothing on the screen.

# cs:4.1.1.13 ¦ cs4_1_1_13-trace
A local variable is declared inside a subroutine. It has two properties:
- It exists only while the subroutine is running.
- It can be used only inside that subroutine.
Two subroutines can both have a local variable called <code>x</code>. They are different variables in different places in memory. A change to one does not change the other.
It is good practice to use local variables. A subroutine then works on its own, so it is easier to test and to use again. Nobody can change its variables by accident, and the memory is free again when it ends.
In a trace table, use a separate column for each local variable, such as "x in Main" and "x in Change".
! Every new call starts with new local variables. They do not remember the values from the last call.

# cs:4.1.1.14 ¦ cs4_1_1_14-trace
A global variable is declared outside all subroutines. Every part of the program can use it and change it. It exists for the whole run.
This is sometimes easy, but it has problems:
- Any subroutine can change it, so a mistake is hard to find.
- Two parts of a program can use the same name by accident.
- A subroutine that needs a global variable cannot be moved to another program so easily.
- It uses memory for the whole run.
So use local variables and parameters where you can. A constant that is global is fine, because nothing can change it.
When you trace, give each global variable one column. Every subroutine works with that same column.
! If a subroutine declares a local variable with the same name, that name means the local one inside it. The global one does not change.

# cs:4.1.1.15 ¦ cs4_1_1_15-depth ¦ trbhtb
When a subroutine is called, the computer must remember where to go back to. It saves this in a stack frame, and puts the frame on the call stack.
A stack frame holds:
- the return address: where to carry on after the subroutine,
- the parameters,
- the local variables.
1. At a call, a new frame is pushed onto the stack.
2. The subroutine runs and uses the values in its own frame.
3. At the end, the frame is popped, and the program carries on at the return address.
If A calls B and B calls C, there are three frames for them, with C on top. C must finish first. This is why a stack is the right structure: last in, first out.
! Very deep recursion can fill the whole call stack. This is called a stack overflow.
~ The program starts in Main: $1$ frame.
~ Main calls Save: $2$ frames. Save calls Sort: $3$ frames. Sort calls Load: $4$ frames.
~ While Load is running, the stack holds Main, Save, Sort, Load. Load is on top, because it was called last.
~ Load ends, so its frame is removed: $3$ frames. Sort calls Show: $4$ frames again.
~ Show, Sort and Save end one after another: $3$, $2$, $1$ frames. The greatest number was $4$.

# cs:4.1.1.16 ¦ cs4_1_1_16-trace ¦ 6kufin
A recursive subroutine calls itself. Each call works on a smaller problem of the same kind. It needs two parts:
- a base case, which gives an answer without another call,
- a general case, which calls the subroutine again with a value that is closer to the base case.
<pre class="code">int Fact(int n)⏎{⏎    if (n == 0) return 1;⏎    return n * Fact(n - 1);⏎}</pre>
1. Write each call on a new line until you reach the base case: Fact(3) = 3 × Fact(2), Fact(2) = 2 × Fact(1), Fact(1) = 1 × Fact(0), Fact(0) = 1.
2. Go back up and fill in the values: $1$, $1$, $2$, $6$.
Recursion often makes code short and close to the definition. A loop usually needs less memory, because each recursive call needs a new stack frame.
! Without a base case that is always reached, the calls never stop, and you get a stack overflow.
~ Go down until the base case: F(4) $= 4 +$ F(3).
~ F(3) $= 3 +$ F(2), F(2) $= 2 +$ F(1), F(1) $= 1 +$ F(0).
~ F(0) is the base case, because <code>n == 0</code> is true. It returns $4$ without another call.
~ Now go back up: F(1) $= 1 + 4 = 5$.
~ F(2) $= 2 + 5 = 7$, and F(3) $= 3 + 7 = 10$.
~ F(4) $= 4 + 10 = 14$. This is the output.
~ Count the calls: F(4), F(3), F(2), F(1), F(0). That is $5$.

# cs:4.1.2.1 ¦ cs4_1_2_1-spot
A paradigm is a style of programming. You need to know two of them here.
- Procedural: the program is a set of subroutines. Data is passed between them. You think: "Which steps are needed?"
- Object-oriented: the program is a set of objects. Each object keeps its own data together with the methods that work on it. You think: "Which things are there, and what can they do?"
Procedural programming suits small tasks with a clear order of steps, for example a calculation. Object-oriented programming suits large programs with many things of similar kinds, for example a game with many characters. New kinds can be added by inheritance, without changing the old code.
You can solve most problems in both styles. C# supports both.
! Using subroutines does not make a program object-oriented. Look for classes that keep data and methods together.

# cs:4.1.2.2 ¦ cs4_1_2_2-chart
In the structured approach, you start with the whole task and split it into smaller tasks, again and again, until each one is easy to program. This is called top-down design. Each small task becomes a subroutine.
A hierarchy chart shows the result. The main program is at the top. A line goes down from each subroutine to the ones that it calls. It shows what is part of what. It does not show the order or the conditions.
A structured program uses:
- subroutines with one clear job each,
- parameters and return values, and few global variables,
- only sequence, selection and iteration,
- good names, comments and indentation.
This makes it easier to understand, to test and to share between programmers.
! To count what a subroutine calls, count only the lines that go down from it. Do not count the lines further below.

# cs:4.1.2.3 ¦ cs4_1_2_3-diagram
A class is a plan. It says which data (attributes) and which methods its objects have. An object is one real thing that was made from the plan. Making it is called instantiation: <code>Dog d = new Dog();</code>
- Encapsulation: data and methods are kept together, and the data is private. Other code can use it only through public methods.
- Inheritance: a class takes over everything from a parent class and adds to it. A Dog "is an" Animal.
- Polymorphism: the same method name does different things for different classes. With overriding, a child class replaces a method of its parent.
- Aggregation: an object contains other objects. A Car "has" Wheels.
In a class diagram, $+$ means public, $-$ means private and # means protected. An arrow points from the child class to its parent.
There are two kinds of aggregation. In composition (filled diamond) the part is destroyed with the whole. In association (empty diamond) the part can exist without it.
! A child class has all attributes of its parents too. Count them when you are asked what an object has.

# cs:4.2.1.1 ¦ cs4_2_1_1-choose
A data structure is a way of organising data so that a program can use it efficiently. The right one makes a program simple and fast.
- Array: fixed number of items of one type, found by index.
- Record: different fields that belong to one thing.
- Stack: last in, first out. Queue: first in, first out.
- Graph: things and the connections between them. Tree: a hierarchy.
- Hash table or dictionary: find a value quickly from a key.
To choose, ask:
1. How do I find an item: by position, by key, or only at the ends?
2. In which order do items leave?
3. Are there connections between the items?
4. Does the number of items change?
Examples: undo in an editor needs a stack, a printer needs a queue, and a road map needs a graph.
! Do not just name the structure. Say which property of it fits the problem.

# cs:4.2.1.2 ¦ cs4_2_1_2-index ¦ 1cgc4n3
An array stores many values of the same type under one name. You reach each value by its index. In C# the first index is $0$, so an array with $6$ items has the indexes $0$ to $5$.
A two-dimensional array is like a table. <code>m[r, c]</code> is the item in row $r$ and column $c$. It has rows × columns items. You usually visit all of them with two nested loops: the outer loop for the rows and the inner loop for the columns.
An array with one dimension can stand for a list or a vector, and an array with two dimensions can stand for a table or a matrix. More dimensions are possible, for example floor, row and seat in a theatre.
When you trace code that changes an array:
1. Write the array with the indexes above it.
2. Do one line at a time and cross out old values.
! In <code>a[4] = a[2] + a[3]</code>, use the values as they are now. An earlier line may have changed them.
~ Write the array with its indexes: $0$: 20, $1$: 23, $2$: 1, $3$: 26, $4$: 12, $5$: 6.
~ <code>a[2] = a[4]</code> copies the $12$ to index $2$. The array is now 20, 23, 12, 26, 12, 6.
~ <code>a[4] = a[2] + a[3]</code> uses the new value at index $2$: $12 + 26 = 38$. The array is now 20, 23, 12, 26, 38, 6.
~ <code>a[4]</code> is $38$. There are $6$ items, so <code>a[a.Length - 1]</code> is <code>a[5]</code>, which is $6$. <code>a[2]</code> is $12$.
~ The indexes start at $0$, so the largest one is $6 - 1 = 5$.

# cs:4.2.1.3 ¦ cs4_2_1_3-csv
Variables are lost when a program ends. To keep data, write it to a file.
- A text file stores everything as characters. You can read it in any editor. A CSV file is a text file with one record on each line and commas between the fields.
- A binary file stores values in the same form as in memory, for example $4$ bytes for each <code>int</code>. It is often smaller and faster to read, but people cannot read it in a text editor.
A record is a group of fields about one thing, such as the name and the mark of a pupil. A file often holds many records.
To read a text file with records:
1. Read one line.
2. Split it at the commas.
3. Convert fields to numbers where you need them.
4. Repeat until the file ends.
The size of a binary file is the size of one record × the number of records.
! After you split a line, every field is still a string. Convert it before you calculate.

# cs:4.2.1.4 ¦ cs4_2_1_4-which
An abstract data type (ADT) says what you can do with some data, but not how it is stored. A queue is an example: you can add at the back and remove at the front. You can build it with an array or with linked items.
A static structure has a fixed size. The memory is reserved before it is used.
- Good: simple, and you can go straight to any item.
- Bad: it can become full, or it wastes memory.
A dynamic structure grows and shrinks while the program runs. It takes memory from the heap when it needs it.
- Good: no wasted space for items that do not exist, and no fixed limit.
- Bad: it needs extra memory for pointers, and it takes time to get and return memory.
In a linked list, each item stores a pointer to the next one. To follow it, begin at the start pointer and jump from item to item until you meet the end mark.
! In a linked list, the order is decided by the pointers and not by the places in memory.

# cs:4.2.2.1 ¦ cs4_2_2_1-circular ¦ 13kkiki
A queue is first in, first out (FIFO), like people at a till. Items join at the rear and leave from the front. You need two pointers: front and rear.
- Linear queue: both pointers only move forwards. Places at the start that are free again are not used.
- Circular queue: after the last place, the pointers go back to $0$. The new rear is $(\text{rear} + 1)$ MOD size.
- Priority queue: each item has a priority. The item with the highest priority leaves first. Items with the same priority leave in the order in which they came.
To add an item to a circular queue:
1. Check if it is full, for example with a count of the items.
2. Move rear on by one, with MOD.
3. Store the item there and add $1$ to the count.
To remove one: check if it is empty, take the item at front, move front on with MOD, and subtract $1$ from the count.
! Always check for full before you add, and for empty before you remove. These checks earn marks.
~ At the start, front is $3$ (Ali) and rear is $4$ (Ivy). There are $2$ items.
~ Remove an item: Ali leaves. front moves to $4$.
~ Add Gus: rear is $(4 + 1)$ MOD $5 = 0$, so Gus goes to location $0$.
~ Remove an item: Ivy leaves. front is $(4 + 1)$ MOD $5 = 0$.
~ Add Hal: rear is $1$. Add Mia: rear is $2$.
~ The removed items are Ali, Ivy. At the end front is $0$, rear is $2$, and the $3$ items are Gus, Hal, Mia.

# cs:4.2.3.1 ¦ cs4_2_3_1-trace ¦ ao0avm
A stack is last in, first out (LIFO), like a pile of plates. You add and remove only at the top.
- Push: put an item on the top.
- Pop: take the top item off and return it.
- Peek (or top): look at the top item without removing it.
- You can also test if it is empty or full.
In an array, a variable <code>top</code> holds the index of the top item. For an empty stack it is $-1$.
1. Push: check that it is not full, add $1$ to top, and store the item there.
2. Pop: check that it is not empty, take the item at top, and subtract $1$ from top.
Uses: undo, the back button of a browser, the call stack for subroutines, and evaluating Reverse Polish notation. A stack also reverses the order of items.
! Popping from an empty stack is stack underflow. Pushing onto a full stack is stack overflow.
~ Four items are pushed. From the bottom to the top the stack is Eve, Pam, Oz, Ivy. This is the largest size: $4$.
~ The first Pop takes the top item: Ivy. The stack is Eve, Pam, Oz.
~ The second Pop takes Oz, and the third takes Pam. The stack is only Eve.
~ Peek shows Eve, but does not remove it. So the names are Ivy, Oz, Pam, Eve.
~ One item is left, so Count is $1$.

# cs:4.2.4.1 ¦ cs4_2_4_1-matrix
A graph shows connections. The things are vertices (or nodes) and the connections are edges (or arcs).
- Weighted: each edge has a number, such as a distance.
- Undirected: you can go both ways. Directed: an edge has an arrow and goes one way.
A program can store a graph in two ways.
- Adjacency matrix: a table with a row and a column for each vertex. It has $1$ (or the weight) where there is an edge. You can test one edge very quickly, but it needs $n^2$ places, also for edges that do not exist. Good for many edges, and when edges are often tested or changed.
- Adjacency list: for each vertex, a list of its neighbours. It stores only edges that exist. Good for few edges (a sparse graph).
1. To write a matrix, take one row at a time and mark each neighbour.
2. For an undirected graph, check that it is symmetrical about the main diagonal.
! In an undirected graph each edge appears twice in the matrix, so the number of ones is $2 \times$ the number of edges.

# cs:4.2.5.1 ¦ cs4_2_5_1-build ¦ 1p823sz
A tree is a connected, undirected graph with no cycles. So there is exactly one path between any two nodes, and $n$ nodes have $n - 1$ edges.
In a rooted tree, one node is the root. Every other node has one parent. A node with no children is a leaf. A binary tree is a rooted tree in which each node has at most two children.
A binary search tree keeps data in order. Smaller items go to the left and larger items to the right.
1. Put the first item at the root.
2. For each new item, start at the root and compare.
3. Go left if it is smaller, and right if it is larger.
4. Repeat until you reach an empty place, and put it there.
You can store it in three arrays: the data, the index of the left child and the index of the right child. $-1$ means no child.
! Always add the items in the given order. Another order can give a different tree.
~ Kim is first, so Kim is the root.
~ Eve comes before Kim in the alphabet, so Eve goes to the left. Oz comes after Kim, so Oz goes to the right.
~ Hal: before Kim, go left to Eve. After Eve, so Hal is the right child of Eve.
~ Cal: before Kim, go left to Eve. Before Eve, so Cal is the left child of Eve.
~ Pam: after Kim, go right to Oz. After Oz, so Pam is the right child of Oz.
~ Gus: before Kim, after Eve, then before Hal. So Gus is the left child of Hal, and Hal is the parent of Gus.
~ Leaves have no children. They are Cal, Gus and Pam, so there are $3$.

# cs:4.2.6.1 ¦ cs4_2_6_1-insert ¦ pafvci
A hash table finds data very quickly, without searching. A hash function turns the key into a number, and this is the location where the record is stored. For example: location = key MOD $11$.
To find a record, apply the same function to its key and look there. On average this takes the same time, however many records there are.
Two keys can give the same location. This is a collision. One way to deal with it is linear probing:
1. Work out the hash value.
2. If the location is free, store the item.
3. If not, try the next location. After the last one, go back to $0$.
4. Stop at the first free location.
To look up a key, follow the same path until you find it or reach an empty location. Another way is to keep a list at each location.
When the table becomes too full, there are many collisions. Then you make a larger table and insert every item again with a new hash function. This is called rehashing.
! Do not copy items to the same locations in the new table. Each hash value must be worked out again.
~ $81$ MOD $8 = 1$, because $81 = 10 \times 8 + 1$. Location $1$ is free, so $81$ goes there.
~ $33$ MOD $8 = 1$. Location $1$ is used, so this is a collision. Location $2$ is free, so $33$ goes there.
~ $38$ MOD $8 = 6$. It is free.
~ $20$ MOD $8 = 4$. It is free.
~ $55$ MOD $8 = 7$. It is free. So there was only $1$ collision.
~ The load factor is items ÷ locations: $5 \div 8 = 0.625$.

# cs:4.2.7.1 ¦ cs4_2_7_1-words
A dictionary is a collection of key and value pairs. You give the key and get the value, like looking up a word in a real dictionary. Each key appears only once.
<pre class="code">var age = new Dictionary&lt;string, int&gt;();⏎age["Mia"] = 17;⏎Console.WriteLine(age["Mia"]);</pre>
A dictionary is often built with a hash table, so finding a key is very fast.
Two common uses:
- Counting: the key is the word and the value is how often it appears. For each word: if it is already a key, add $1$. If not, add it with the value $1$.
- Compression: each different word is stored once with a number, and the text is stored as a list of these numbers.
1. When you trace, make a table with the columns key and value.
2. Go through the data once, and change or add one row each time.
! A key that is not there causes an exception in C#. Test it first with <code>ContainsKey</code>.

# cs:4.2.8.1 ¦ cs4_2_8_1-dot
A vector is a list of numbers, such as $[2, 5]$. You can store it as an array, as a dictionary, or see it as a function from the index to the number. You can also draw it as an arrow.
- Addition: add the numbers in the same places. $[2, 5] + [1, 3] = [3, 8]$. This moves (translates) an arrow.
- Multiplying by a scalar: multiply each number. $3[2, 5] = [6, 15]$. This makes the arrow longer or shorter (scaling).
- Dot product: multiply the matching numbers and add. $[2, 5] \cdot [1, 3] = 2 \times 1 + 5 \times 3 = 17$. The result is one number. It is used to find the angle between two vectors.
A convex combination of $u$ and $v$ is $\alpha u + \beta v$, where $\alpha, \beta \ge 0$ and $\alpha + \beta = 1$. It lies on the straight line between the tips of $u$ and $v$.
! The dot product is a number, not a vector.

# cs:4.3.1.1 ¦ cs4_3_1_1-orders ¦ pz490z
Both searches visit every vertex of a graph that can be reached from the start. The order is different.
- Breadth-first: visit all neighbours first, then their neighbours, like a wave. It uses a queue. Use: the shortest path in a graph without weights.
- Depth-first: follow one path as far as possible, then go back to the last vertex with an unvisited neighbour. It uses a stack or recursion. Use: finding a way through a maze.
Breadth-first by hand:
1. Mark the start and put it into the queue.
2. Take the front vertex out of the queue.
3. Add all of its neighbours that are not marked yet, and mark them.
4. Repeat until the queue is empty.
Depth-first by hand:
1. Visit the vertex.
2. Go to its first unvisited neighbour, and do the same there.
3. If there is none, go back one step.
! Use the rule for choices in the question, usually alphabetical order. And never visit a vertex twice.
~ First write the neighbours of each vertex in alphabetical order. You see them in the table below.
~ Breadth-first: put D into the queue. Take it out and add its neighbours A, C, F.
~ Take out A: B is new, so add it. Take out C: E is new, so add it. Take out F: nothing is new.
~ Take out B: add G. Take out E: add H. The order is D, A, C, F, B, E, G, H.
~ Depth-first: from D go to A, the first neighbour. From A go to B, and from B go to C (A was visited already).
~ From C go to E, from E to G, and from G to H. All neighbours of H have been visited, so go back.
~ G and E have no unvisited neighbours. C still has F, so visit F. The order is D, A, B, C, E, G, H, F.

# cs:4.3.2.1 ¦ cs4_3_2_1-orders ¦ 1ulwxpd
Traversing a tree means visiting every node once. There are three orders. The name tells you when the node itself is visited.
- Pre-order: node, left, right. Use: copying a tree.
- In-order: left, node, right. Use: output of a binary search tree in ascending order.
- Post-order: left, right, node. Use: changing infix to Reverse Polish notation, or emptying a tree.
A trick for drawings: walk around the outside of the tree, starting at the root and going down the left side. Mark each node on its left for pre-order, at the bottom for in-order, or on its right for post-order. Write the node when you pass its mark.
Without the trick:
1. Start at the root.
2. Treat the whole left part as a small tree and finish it.
3. Do the same with the right part, and write the node at the right moment.
! "Left" means the whole left subtree, not just the left child.
~ The root is F. Its left subtree has the root H, and its right subtree has the root S.
~ Pre-order (node, left, right): write F. Then the subtree of H: H, J, D, E, B. Then the subtree of S: S, M. Together: F, H, J, D, E, B, S, M.
~ In-order (left, node, right): begin at the bottom left. The subtree of H gives D, J, H, B, E. Then F. Then M, S. Together: D, J, H, B, E, F, M, S.
~ Post-order (left, right, node): the subtree of H gives D, J, B, E, H. Then M, S. The root is last. Together: D, J, B, E, H, M, S, F.
~ Check: every order must have all $8$ nodes, each exactly once.

# cs:4.3.3.1 ¦ cs4_3_3_1-evaluate ¦ a9yv6e
We usually write infix: the operator is between the numbers, as in $3 + 4$. In Reverse Polish notation (RPN, postfix) the operator comes after them: $3\ 4\ +$.
RPN needs no brackets and no rules for the order of operations. A computer can evaluate it from left to right with a stack.
To evaluate:
1. Read from left to right.
2. Push each number onto the stack.
3. At an operator, pop two numbers, calculate, and push the result.
4. At the end, one number is left. This is the answer.
To change infix into RPN:
1. Put brackets around every operation in the order in which it is done.
2. Move each operator to the end of its own bracket.
3. Remove the brackets. $(a + b) \times c$ becomes $a\ b\ +\ c\ \times$.
! For $-$ and $\div$ the order matters. The number that is popped second comes first: $8\ 2\ -$ is $8 - 2$.
~ Read $2$ and $7$ and push them. The stack is 2, 7.
~ Read −. Pop $7$, then pop $2$. The number that was popped second comes first: $2 - 7 = -5$. Push it.
~ Read $2$ and $6$ and push them. The stack is −5, 2, 6. This is the largest size: $3$.
~ Read +. Pop $6$ and $2$, and push $2 + 6 = 8$. The stack is −5, 8.
~ Read +. Pop $8$ and $-5$, and push $-5 + 8 = 3$. This is the answer.

# cs:4.3.4.1 ¦ cs4_3_4_1-count
A linear search looks at each item, one after the other, until it finds the target or reaches the end.
<pre class="code">for (int i = 0; i &lt; a.Length; i++)⏎    if (a[i] == target) return i;⏎return -1;</pre>
- Best case: the target is first, so $1$ comparison.
- Worst case: it is last or missing, so $n$ comparisons.
- On average, about half of the list if it is there.
The time grows in proportion to the number of items, so the time complexity is $O(n)$.
The big advantage is that the list does not need to be sorted. It is also simple, and fine for short lists.
! Say that it is not there only after the whole list has been checked, not after the first item that is different.

# cs:4.3.4.2 ¦ cs4_3_4_2-trace ¦ 4rjp8o
A binary search works like finding a name in a phone book. You look in the middle and throw away the half that cannot contain the target. The list must be sorted.
1. Set low to the first index and high to the last index.
2. mid = (low + high) DIV $2$.
3. If the item at mid is the target, stop.
4. If the target is larger, set low = mid + 1. If it is smaller, set high = mid − 1.
5. Repeat from step 2. If low is greater than high, the target is not there.
Each step halves the list, so it is very fast: a million items need at most $20$ comparisons. The time complexity is $O(\log n)$. The greatest number of comparisons is how often you can halve $n$ until you reach $1$, plus one.
! It does not work on an unsorted list. If the question asks for a condition, this is it.
~ low is $0$ and high is $12$. The middle is $(0 + 12)$ DIV $2 = 6$. Item $6$ is Ivy.
~ Oz comes after Ivy, so everything up to index $6$ is out. low becomes $6 + 1 = 7$.
~ The middle is $(7 + 12)$ DIV $2 = 19$ DIV $2 = 9$. Item $9$ is Leo.
~ Oz comes after Leo, so low becomes $10$.
~ The middle is $(10 + 12)$ DIV $2 = 11$. Item $11$ is Oz, so it is found.
~ The checked indexes are $6, 9, 11$, so $3$ items were compared.

# cs:4.3.4.3 ¦ cs4_3_4_3-trace
In a binary search tree, everything to the left of a node is smaller, and everything to the right is larger. So one comparison tells you which side to look at.
1. Start at the root.
2. If the node is the target, stop.
3. If the target is smaller, go to the left child. If it is larger, go to the right child.
4. If there is no child on that side, the target is not in the tree.
If the tree is balanced, each step removes about half of the nodes. So the time complexity is $O(\log n)$, the same as for a binary search.
If the items were added in sorted order, the tree is just one long line. Then a search can take $n$ steps.
! List only the nodes that are compared, from the root down. Do not list all nodes on that side.

# cs:4.3.5.1 ¦ cs4_3_5_1-passes ¦ 1fpg4dp
A bubble sort compares neighbours and swaps them if they are in the wrong order. In each pass, the largest item that is left "bubbles" to the end.
1. Compare the first two items. Swap them if the first is larger.
2. Move on one place, and compare again, up to the end of the unsorted part.
3. That is one pass. The last item is now in its final place.
4. Repeat for the rest. Stop if there was a pass without any swaps.
The first pass needs $n - 1$ comparisons, the second $n - 2$, and so on. Together this is about $\frac{n^2}{2}$, so the time complexity is $O(n^2)$. With twice as many items, it takes about four times as long.
It is simple and needs almost no extra memory, but it is slow for long lists.
! Write the list after the whole pass, not after each swap, unless you are asked for that.
~ First pass. $8$ and $9$: in order. $9$ and $38$: in order.
~ $38$ and $1$: swap. $38$ and $3$: swap. $38$ and $2$: swap. $38$ and $48$: in order.
~ After the first pass: 8, 9, 1, 3, 2, 38, 48. There are $7$ items, so there were $6$ comparisons.
~ The largest item, $48$, is certain to be in its final place.
~ Second pass. $8$ and $9$: in order. $9$ and $1$: swap. $9$ and $3$: swap. $9$ and $2$: swap. $9$ and $38$: in order.
~ After the second pass: 8, 1, 3, 2, 9, 38, 48.

# cs:4.3.5.2 ¦ cs4_3_5_2-merge ¦ 1lbu6sb
A merge sort is a divide and conquer algorithm. It splits the problem into halves, and puts the solved halves together.
1. Split the list into halves again and again, until each part has one item. A list with one item is already sorted.
2. Merge neighbouring parts into sorted lists, until there is one list.
To merge two sorted lists:
1. Compare the first items of both lists.
2. Move the smaller one to the result.
3. Repeat. When one list is empty, copy the rest of the other.
There are about $\log_2 n$ levels, and each level handles $n$ items. So the time complexity is $O(n \log n)$. For long lists this is much faster than a bubble sort. The disadvantage is that it needs extra memory for the new lists.
! While merging, only compare the two front items. Everything behind them is larger or equal.
~ Compare the front items $3$ and $5$. $3$ is smaller, so write $3$.
~ Compare $9$ and $5$: write $5$. Compare $9$ and $21$: write $9$.
~ Compare $58$ and $21$: write $21$. Compare $58$ and $25$: write $25$. The first five are 3, 5, 9, 21, 25.
~ Compare $58$ and $55$: write $55$. List 2 is empty now. That was comparison number $6$.
~ Copy the rest of list 1 without comparing: $58$ and $60$. That is $2$ items.

# cs:4.3.6.1 ¦ cs4_3_6_1-path ¦ 1vllpae
Dijkstra's algorithm finds the shortest path from one vertex to the others in a weighted graph. It is used in sat navs and for sending packets through a network.
1. Give the start the distance $0$ and all others infinity.
2. Choose the unvisited vertex with the smallest distance.
3. For each unvisited neighbour, calculate: distance of this vertex + weight of the edge.
4. If this is smaller than the old distance, write the new one and note which vertex you came from.
5. Mark the vertex as visited. Its distance is now final.
6. Repeat from step 2.
To find the path, start at the end and follow the "came from" notes back to the start.
The algorithm does not work with negative weights.
! Always choose the smallest distance of all unvisited vertices, not just of the neighbours of the last one.
~ Start: A has the distance $0$, and all others have infinity.
~ From A: B gets $0 + 6 = 6$, and C gets $0 + 7 = 7$. A is finished.
~ B is the nearest, with $6$. From B: D gets $6 + 8 = 14$. C would get $6 + 14 = 20$, which is more than $7$, so C stays.
~ C is next, with $7$. It gives no shorter distance.
~ D is next, with $14$. From D: E gets $14 + 19 = 33$, and F gets $14 + 18 = 32$.
~ F is the nearest now, with $32$. It is the end, so its distance is final.
~ Go back: F came from D, D came from B, and B came from A. The path is A, B, D, F.

# cs:4.4.1.1 ¦ cs4_4_1_1-order ¦ j05j8l
Logic problems need no special knowledge. You need a clear way of using the facts.
1. Write the facts in a short form, for example "V < S" for "Vic finished before Sam".
2. Choose a picture that fits: a line for an order, or a table with ticks and crosses for matching.
3. Put in the facts that are certain first.
4. If you are stuck, try one possibility. If it leads to a contradiction, it is wrong, and you cross it out.
5. At the end, check every fact against your answer.
For puzzles with true and false statements, take each person in turn. Assume that this person did it, and count how many statements are true. Keep only the case that fits.
! Do not stop at the first answer that fits. Check if another one is also possible.
~ Write the facts in a short form, with the higher box first: Green, Pink. White, Green. Pink, Blue. Red, White.
~ Join facts that share a colour. White, Green and Green, Pink give White, Green, Pink.
~ Add Blue under Pink: White, Green, Pink, Blue.
~ Add Red above White: Red, White, Green, Pink, Blue.
~ Check each fact in this order. All four are true. Red is at the top, Green is in the middle, and only Blue comes after Pink.

# cs:4.4.1.2 ¦ cs4_4_1_2-pseudo ¦ 1kyeu2i
An algorithm is a sequence of clear steps that solves a problem and always comes to an end. It can be written in pseudo-code, which is not a real language, so it cannot be run.
In AQA pseudo-code:
- <code>a ← 5</code> gives $a$ the value $5$.
- <code>IF … THEN … ELSE … ENDIF</code> is a selection.
- <code>WHILE … ENDWHILE</code> tests at the start. <code>REPEAT … UNTIL</code> tests at the end, so it always runs at least once.
- <code>FOR i ← 1 TO 5 … ENDFOR</code> counts, and includes $5$.
To trace by hand:
1. Make a column for each variable and one for the output.
2. Do one line at a time and write only what changes.
3. Go back to the condition at the end of each repeat.
Tests can show that an algorithm is wrong. A few correct tests cannot prove that it is always right.
! <code>REPEAT … UNTIL</code> stops when its condition is true. <code>WHILE</code> stops when its condition is false.
~ Start: $a = 8$, $b = 32$, $c = 0$.
~ Repeat 1: $8 > 0$. $8$ MOD $2 = 0$, so $c$ stays. $a = 8$ DIV $2 = 4$, and $b = 64$.
~ Repeat 2: $4$ MOD $2 = 0$, so $c$ stays. $a = 2$, $b = 128$.
~ Repeat 3: $2$ MOD $2 = 0$, so $c$ stays. $a = 1$, $b = 256$.
~ Repeat 4: $1$ MOD $2 = 1$, so $c = 0 + 256 = 256$. $a = 0$, $b = 512$.
~ Now $a > 0$ is false. The loop stops after $4$ repeats, and the output is $256$.
~ $8 \times 32 = 256$, so the algorithm multiplies the two numbers.

# cs:4.4.1.3 ¦ cs4_4_1_3-needed
Abstraction means leaving out details that do not matter for the problem. This makes the problem simpler.
There are two kinds that you should be able to name:
- Representational abstraction: you remove unnecessary details. A map of the underground shows the stations and lines, but not the real distances.
- Abstraction by generalisation or categorisation: you group things by what they have in common. A dog and a cat are both "a kind of" animal.
1. Ask what the model is used for.
2. Keep each detail that changes the answer.
3. Remove everything else.
The same thing can need different abstractions. A walker needs the hills on a map, but a train passenger does not.
! Do not say only "removing details". Say "removing details that are not needed for this problem", and give an example from the question.

# cs:4.4.1.4 ¦ na4_4_1_4-members
Information hiding means that an object hides how it works. Other parts of the program see only what they need.
What is visible is the interface: the names of the public methods, their parameters and what they return. What is hidden is the implementation: the private data and the code inside.
You use a TV in the same way. The remote control is the interface, and you do not need to know the electronics.
Advantages:
- You can change the inside without changing any code that uses the object.
- Other code cannot put wrong values into the data by accident.
- A programmer needs to understand only the interface.
In C#, <code>private</code> hides a member and <code>public</code> shows it.
! Hiding does not mean secret or encrypted. Programmers can still read the source code, but other classes cannot use the private parts.

# cs:4.4.1.5 ¦ cs4_4_1_5-general
Procedural abstraction starts with one calculation with real numbers and turns it into a general method.
1. Look at the calculation: $8 \times 3 + 3$.
2. Find the values that could be different next time, and replace each by a name: $\text{price} \times \text{number} + \text{fee}$.
3. Give the method a name and make the values its parameters: <code>TicketCost(price, number, fee)</code>.
Now you have removed the actual values and kept only the method. The result is a procedure. You can use it again for other values.
There is a further step: functional abstraction hides the method as well. Then you only know what comes out for each input.
! Do not turn everything into a parameter. A number that never changes, such as $60$ minutes in an hour, can stay.

# cs:4.4.1.6 ¦ cs4_4_1_6-table ¦ axanp2
With functional abstraction, you know what a function does, but not how it does it. The method of calculation is hidden.
When you call <code>Sqrt(49)</code> you get $7$. You need to know the name, the inputs and what the result means. You do not need to know which algorithm finds the root.
Compare the three steps:
- A calculation with real numbers.
- Procedural abstraction: the actual values are hidden behind parameters. The method can still be seen.
- Functional abstraction: the method is hidden too.
So two functions with different code inside are the same for the user if they give the same output for every input. The faster one can replace the slower one, and nothing else has to be changed.
! In an exam, say exactly what is hidden: the particular method of the computation.
~ When the input goes up by $1$, the output goes up by $3$. So the rule begins with $3 \times$ input.
~ For the input $1$ this gives $3$, but the output is $0$. So subtract $3$: output $= 3 \times$ input $- 3$.
~ Check with the input $3$: $3 \times 3 - 3 = 6$. It fits.
~ Input $12$: $3 \times 12 - 3 = 33$.
~ Output $48$: $3 \times$ input $= 51$, so the input is $17$.
~ You cannot know the steps inside f, because different methods can give the same outputs.

# cs:4.4.1.7 ¦ cs4_4_1_7-levels
Data abstraction hides how data is really stored. You think about what the data means and what you can do with it.
For example, you use a stack with push and pop. You do not need to know if it is stored in an array with a pointer, or as a linked list. Even an <code>int</code> is an abstraction: you do not think about its bits.
This lets you build new kinds of data from old ones. A fraction can be made from two integers, with operations such as add and multiply. After that, the program works with fractions.
Advantages:
- The way of storing can be changed later without changing the rest of the program.
- Code is easier to write, because you think in terms of the problem.
! Push and pop belong to the abstract level. "Add $1$ to top and write into the array" belongs to the storage level.

# cs:4.4.1.8 ¦ cs4_4_1_8-match
Problem abstraction, also called reduction, means removing details until the problem looks like one that has already been solved. Then you can use the known solution.
A famous example is the bridges of Königsberg. People asked if they could walk over every bridge exactly once. The shapes of the islands do not matter. So each piece of land becomes a vertex, and each bridge becomes an edge. Now it is a problem about graphs. The answer depends only on how many edges meet at each vertex: at most two vertices may have an odd number.
1. Ask which details really affect the answer.
2. Remove the rest.
3. Ask: does this look like finding a shortest path, sorting, searching or colouring a graph?
4. Solve the known problem, and translate the answer back.
! Do not forget the last step. The answer must be about bridges or towns again, not about vertices.

# cs:4.4.1.9 ¦ cs4_4_1_9-split
Decomposition means breaking a problem into smaller sub-problems, and breaking these up again, until each one is easy to solve. Every sub-problem should do one clear job.
Example, a program for selling cinema tickets:
- show the films and times
- let the customer choose seats
- calculate the price
- take the payment
- print the ticket
Each part can then become a subroutine.
Advantages:
- A small problem is easier to understand and to test.
- Different people can work at the same time.
- Parts can be used again in other programs.
1. Ask which main tasks are needed.
2. Ask which of them are still too big, and split these again.
3. Check that all parts together solve the whole problem.
! Decomposition splits up. Composition is the opposite: it puts parts together.

# cs:4.4.1.10 ¦ cs4_4_1_10-compose
Composition means putting smaller parts together to make a larger one. It is the opposite of decomposition.
- Procedures: a compound procedure calls simpler ones in the right order. Here the result of one can be the input of the next.
- Data: simple data objects are joined into a compound one. Two numbers make a Point, two Points make a Line, and three Points make a Triangle. A tree is built from nodes and pointers.
To find the result of a composed procedure:
1. Find out which part runs first.
2. Work out its result.
3. Use this result as the input of the next part.
Every part was tested on its own, so the larger program is easier to build and to check.
! The order usually matters. "Add $2$, then multiply by $5$" is not the same as "multiply by $5$, then add $2$".

# cs:4.4.1.11 ¦ cs4_4_1_11-steps
Automation means putting abstractions of a real situation into action, so that a computer can solve the problem. Computer science is about building simple, clear models and running them.
1. Create an algorithm.
2. Implement the algorithm in program code (instructions).
3. Implement the model in data structures.
4. Execute the code.
For a traffic model: decide on the rules by which cars move, write these rules as code, store the roads as a graph, and run it for one hour of time.
A model is always a simplification. Decide which details are needed for the answer. Then compare its results with real measurements, and improve the model if they are far apart.
! A model that runs without errors is not automatically correct. The assumptions behind it can be wrong.

# cs:4.4.2.1 ¦ cs4_4_2_1-accept
A finite state machine (FSM) is a machine that is always in one of a fixed number of states. An input moves it from one state to another. A door, a lift or a ticket barrier works like this.
- Circles are states, and arrows are transitions with their inputs.
- An arrow from nowhere marks the start state.
- A double circle is an accepting state.
To test if a string is accepted:
1. Begin at the start state.
2. Read one symbol and follow the arrow with that symbol.
3. Repeat to the end of the string.
4. If you are then in an accepting state, the string is accepted.
A state transition table has the same information: for each state and input, the next state.
A Mealy machine also gives an output with each transition. The label $a \mid b$ means input $a$, output $b$.
! Only the last state counts. Passing through an accepting state earlier does not mean that the string is accepted.

# cs:4.4.2.2 ¦ cs4_4_2_2-ops ¦ 10bcmtr
A set is a collection without order, in which each member appears only once. $\{1, 2, 3\}$ and $\{3, 1, 2\}$ are the same set. $\{\}$ or $\varnothing$ is the empty set.
- Union $A \cup B$: everything in $A$ or in $B$ or in both.
- Intersection $A \cap B$: only what is in both.
- Difference $A \setminus B$: what is in $A$ but not in $B$.
- Cartesian product $A \times B$: all pairs $(a, b)$. It has $|A| \times |B|$ members.
- Subset $A \subseteq B$: every member of $A$ is in $B$. For a proper subset $A \subset B$, the sets must also be different.
Set comprehension describes a set with a rule: $\{x \mid x \in \mathbb{N} \wedge x < 4\}$ is "all $x$ such that $x$ is a natural number and less than $4$", so $\{0, 1, 2, 3\}$.
A set can be finite, countably infinite like $\mathbb{N}$, or not countable like $\mathbb{R}$. The cardinality is the number of members of a finite set.
! Here $\mathbb{N}$ starts with $0$. This is how AQA defines it.
~ Union: write all members of $A$, then add those of $B$ that are missing ($1$ and $4$). In order: $\{1, 2, 3, 4, 6, 9, 10\}$.
~ Intersection: only $6$ and $9$ are in both sets: $\{6, 9\}$.
~ Difference $A \setminus B$: take $A$ and remove everything that is in $B$. $6$ and $9$ go, so $\{2, 3, 10\}$ is left.
~ $A$ has $5$ members and $B$ has $4$. Each pair has one from $A$ and one from $B$, so there are $5 \times 4 = 20$ pairs.

# cs:4.4.2.3 ¦ cs4_4_2_3-match ¦ we67le
A regular expression describes a set of strings in a short way. It is used for searching and for checking input.
- <code>*</code> means zero or more of the item before it.
- <code>+</code> means one or more.
- <code>?</code> means zero or one, so it is optional.
- <code>|</code> means or.
- <code>( )</code> groups several symbols together.
<code>a*</code> gives the empty string, a, aa, aaa, … <code>a(a|b)*</code> gives all strings of a and b that begin with a.
To test if a string matches:
1. Go through the expression from left to right.
2. Use up the symbols of the string as you go.
3. It matches only if you reach the end of both.
A regular expression and a finite state machine are two ways of describing the same sets.
! <code>ab*</code> repeats only the b: a, ab, abb. For ab, abab you need <code>(ab)*</code>, which also allows the empty string.
~ The bracket is one block: either 00 or 1. The star repeats it, and each time you can choose again.
~ 100: use 1, then 00. The string is used up, so yes.
~ 0001: use 00. The next symbol is 0, so we would need another 0 after it, but there is a 1. So no.
~ Length 3: with one 00 and one 1 there are 001 and 100. With no 00 there is 111. That is $3$ strings.
~ The star allows zero blocks, so the shortest string is empty, with $0$ symbols.

# cs:4.4.2.4 ¦ cs4_4_2_4-regular
A language here is just a set of strings. It is a regular language if a finite state machine can accept exactly these strings. This is the same as saying that a regular expression can describe it.
An FSM has a fixed number of states, and this is its only memory. So it can remember simple facts, such as "the number of ones so far is even". But it cannot count without a limit.
- Regular: strings that end in 01, strings with an even number of a, strings of at most $5$ letters.
- Not regular: the same number of a followed by the same number of b, for any number. Correctly matched brackets are not regular for the same reason.
1. Ask: what must the machine remember while it reads?
2. If a fixed number of facts is enough, the language is regular.
3. If the count can grow without limit, it is not.
! Every finite language is regular, even a very large one. You could write one path for each string.

# cs:4.4.3.1 ¦ cs4_4_3_1-check ¦ 1tzuctt
The syntax of a language is the set of rules for what is written correctly. Backus-Naur form (BNF) is a way of writing these rules.
<pre class="code">&lt;digit&gt; ::= 0 | 1 | 2⏎&lt;number&gt; ::= &lt;digit&gt; | &lt;digit&gt;&lt;number&gt;</pre>
- <code>::=</code> means "is defined as", and <code>|</code> means "or".
- A name in <code>&lt; &gt;</code> is explained by another rule. Everything else is written as it is.
The second rule uses itself. This recursion allows numbers of any length. That is why BNF can describe languages that regular expressions cannot, for example matched brackets.
To test a string:
1. Begin with the rule for the whole thing.
2. Choose one of the options and replace the names step by step.
3. If you can make exactly the string, it is valid.
A syntax diagram shows the same rules as a path with arrows. Ovals or circles are symbols to write, and rectangles are other rules. An arrow back means that you may repeat.
! Look for a part of the rule without recursion. It shows the shortest possible string.
~ A code is a letter and then a part, or a letter, a hyphen and then a part. A part is one or more digits from $1$ to $4$.
~ AA244: A is a letter. Next we need a digit or a hyphen, but there is another A. So it is not valid.
~ B411: B is a letter. $4$ is a digit, followed by the part 11. $1$ is a digit, followed by the part 1. So it is valid.
~ A34: A is a letter, and 34 is a part. So it is valid.
~ The rule for part is recursive, because part is also on its right side.

# cs:4.4.4.1 ¦ cs4_4_4_1-compare
Two algorithms can both be correct, but one can be much better. We compare them by:
- time: how the number of steps grows with the size $n$ of the problem,
- space: how much memory they need.
We do not just measure seconds. The result would depend on the computer, the language and the other programs that are running. Counting steps gives a fair comparison.
The important question is what happens for large $n$. An algorithm with $20n$ steps is slower than one with $2n^2$ steps for a small $n$. But they are equal at $n = 10$, and after that $20n$ always wins.
1. Put the value of $n$ into both formulae.
2. Compare the results.
3. To find where they change places, set the formulae equal and solve.
Often you can save time by using more memory, or the other way round.
! "Faster for $n = 5$" does not mean "faster for all $n$".

# cs:4.4.4.2 ¦ cs4_4_4_2-types
To compare algorithms, you need to know how different functions grow. From slow to fast:
- Constant: the same for every $n$.
- Logarithmic: $y = \log_2 x$. If $x$ doubles, $y$ grows by only $1$.
- Linear: $y = 2x$. If $x$ doubles, $y$ doubles.
- Polynomial: $y = 2x^2$. The variable is the base.
- Exponential: $y = 2^x$. The variable is the power. If $x$ grows by $1$, $y$ doubles.
A function maps each member of a set (the domain) to one member of another set (the co-domain).
Permutations: $n$ different things can be put in a row in $n! = n \times (n - 1) \times \ldots \times 1$ ways. For $4$ letters this is $4 \times 3 \times 2 \times 1 = 24$. Factorials grow even faster than $2^n$.
! $x^2$ is polynomial and $2^x$ is exponential. Look at where the variable is.

# cs:4.4.4.3 ¦ cs4_4_4_3-code
Big-O says how the time of an algorithm grows when the problem gets larger. Constants and smaller terms are left out, because they do not matter for a large $n$. So $3n^2 + 5n + 2$ is $O(n^2)$.
- $O(1)$: push onto a stack, or read an array item
- $O(\log n)$: binary search
- $O(n)$: linear search
- $O(n \log n)$: merge sort
- $O(n^2)$: bubble sort
- $O(2^n)$ and $O(n!)$: trying all combinations or orders
To find it from code:
1. One loop to $n$ gives $n$ steps.
2. A loop to $n$ inside a loop to $n$ gives $n \times n$ steps.
3. Loops one after the other are added.
4. A loop that halves the number each time gives $\log n$.
5. Add everything, and keep only the term that grows fastest.
! Two loops one after the other are $O(n)$ and not $O(n^2)$. They must be nested to be multiplied.

# cs:4.4.4.4 ¦ cs4_4_4_4-password
There are things that computers cannot do in practice. There are two reasons.
- Algorithmic complexity: the number of steps grows so fast that even the best computer would need years.
- Hardware: the speed and the amount of memory are limited.
Example: a password of $n$ lower-case letters has $26^n$ possibilities. Each extra letter multiplies the work by $26$.
1. Find the number of possibilities.
2. Divide by the number that the computer can test per second.
3. Change the seconds into hours, days or years.
A faster computer helps very little if the growth is exponential. For $2^n$ steps, a computer that is twice as fast can only do one more item in the same time.
! Say which limit applies: time or memory. "It is too hard" is not enough.

# cs:4.4.4.5 ¦ cs4_4_4_5-classify
A problem is tractable if there is an algorithm that solves it in polynomial time or less, for example $n$, $n \log n$ or $n^3$. It is intractable if it can be solved, but no polynomial time algorithm is known. Then the time is something like $2^n$ or $n!$.
A famous intractable problem is the travelling salesman: find the shortest route that visits every town once and goes back to the start. The number of routes grows with the factorial of the number of towns.
For such problems we use a heuristic. This is a rule that gives a good answer in a sensible time, but not always the best one. For example: always go to the nearest town that you have not visited.
1. Find the largest term in the number of steps.
2. If $n$ is a base ($n^2$, $n^3$), it is tractable.
3. If $n$ is a power ($2^n$) or there is $n!$, it is intractable.
! Intractable does not mean impossible. It can be solved, but not in a useful time for a large $n$.

# cs:4.4.4.6 ¦ cs4_4_4_6-sort
Problems can be put into three groups.
- Tractable: an algorithm solves them in polynomial time. Example: sorting a list.
- Intractable: an algorithm exists, but it takes too long for a large $n$. Example: checking all routes of a travelling salesman.
- Non-computable: no algorithm can solve them for every input, however much time and memory you have. Example: the Halting problem.
The first two groups are computable.
To decide:
1. Is there a method that always gives the correct answer after a finite time? If not, it is non-computable.
2. If there is, how does the number of steps grow?
Faster computers can help with the second group a little, but they never help with the third. A program can still answer some cases of a non-computable problem, but never all of them.
! Trying all possibilities is slow, but if there is a finite number of them, the problem is computable.

# cs:4.4.4.7 ¦ cs4_4_4_7-loops
The Halting problem asks: can you write one program that looks at any program with its input, and says whether it will ever stop, without running it?
Alan Turing proved that this is impossible. No such program can exist.
The idea of the proof: suppose that there is a program H that always gives the right answer. Then build a new program that asks H about itself, and does the opposite. If H says "it stops", it runs for ever. If H says "it runs for ever", it stops. So H is wrong in every case, and H cannot exist.
Why it matters: it shows that some problems cannot be solved by any computer.
Running the program does not help. If it has not stopped after an hour, you do not know if it will stop later.
For one simple loop, you can often decide. Look at how the variable changes, and check if the condition ever becomes false.
! The claim is about all programs. For some single programs it is easy to see if they stop.

# cs:4.4.5.1 ¦ cs4_4_5_1-trace
A Turing machine is a very simple model of a computer. It has:
- a tape with squares that has no end in one direction,
- a read/write head that moves along the tape, one square at a time,
- a finite alphabet of symbols, and a finite set of states with a start state,
- transition rules. A state without rules that lead out of it is a halting state.
A rule looks like $\delta(S_0, 1) = (S_1, 0, \rightarrow)$. It means: in state $S_0$ with the symbol $1$, change to $S_1$, write $0$, and move right.
To trace:
1. Write the tape, the position of the head and the state.
2. Find the rule for this state and symbol.
3. Write the new symbol, move the head, and change the state.
4. Repeat until it halts.
A universal Turing machine reads the description of another machine from its tape and does the same as that machine. It shows the idea of a stored program. Turing machines also define what can be computed: if no Turing machine can do it, no computer can.
! First write the symbol, then move. The new symbol goes into the old square.

# cs:4.13.1.1 ¦ cs4_13_1_1-require
Software is developed in stages: analysis, design, implementation, testing and evaluation. Analysis comes first. You find out what the problem is and what the system must do.
Ways to find out:
- interviews with the users,
- questionnaires for many people,
- watching people at work,
- looking at the forms and files that they use now.
The result is a list of requirements. A good requirement can be tested. "It is fast" is not clear. "It shows the result within $2$ seconds" can be tested.
Often the needs are not clear at the start. Then you make a prototype, a simple first version. The users try it and say what is missing, and the requirements are improved.
A mistake that is found now is cheap to correct. If it is found after the program has been written, it is much more expensive.
! Analysis is about what the system must do. How it does it is part of the design.

# cs:4.13.1.2 ¦ cs4_13_1_2-diagram
In the design stage you plan the solution before you write the code.
- Data structures: which data is needed, and how it is stored.
- Algorithms: how the important parts work, in pseudo-code or a flow chart.
- Modules: how the program is split up, and how the parts work together. A hierarchy chart shows this.
- User interface: what each screen looks like, and how people move between screens.
For a database you draw an entity relationship diagram. For an object-oriented program you draw a class diagram.
A good interface is made for its users. It uses clear words, large buttons where they are needed, and asks before something is deleted.
Design does not happen only once. If a prototype shows a problem, you go back and change the design.
! Testing code and writing code are not part of the design. A test plan can be made at this stage.

# cs:4.13.1.3 ¦ nf4_13_1_3-name
In this stage you turn the design into data structures and code that a computer can run.
Good practice:
- meaningful names for variables and subroutines,
- comments where the code is not easy to understand,
- indentation, and named constants in place of numbers,
- small subroutines with one job.
You do not have to write everything in one go. Begin with the critical path: the parts that everything else depends on, or that are the most difficult. Test each part before you add the next. This way you find big problems early.
In an iterative approach you make a version, show it to the users, improve it, and repeat.
To choose a good name for a subroutine:
1. Trace it with a small example.
2. Say in one sentence what it does.
3. Make the name from this sentence, for example <code>CountEven</code>.
! A comment should say why something is done. "Add $1$ to $i$" does not help anyone.

# cs:4.13.1.4 ¦ cs4_13_1_4-data
Testing looks for mistakes. You choose data so that a wrong program will give a wrong result.
- Normal data: typical values that should be accepted.
- Boundary data: values at the limits, and just outside them.
- Erroneous data: values that should be rejected, for example text in place of a number.
Suppose that a program accepts ages from $6$ to $85$. Normal: $40$. Boundary: $6$ and $85$ are accepted, $5$ and $86$ are rejected. Erroneous: "ten".
For each test, write down before you run it: the data, the reason and the expected result. Then compare this with the actual result.
Boundary data is very important, because programmers often mix up <code>&lt;</code> and <code>&lt;=</code>.
At the end, the users test the finished system with their own data. This is acceptance testing.
! "It worked with one value" is not enough. Try both sides of every limit.

# cs:4.13.1.5 ¦ cs4_13_1_5-criteria
After the system is finished, you check how good it is. This is the evaluation. You compare it with the requirements from the analysis.
Useful criteria:
- Correct: it does what the requirements say.
- Reliable: it works for a long time without failing.
- Usable: people can learn and use it easily.
- Efficient: it is fast and does not need too much memory.
- Maintainable: other programmers can understand and change it.
1. Take each requirement, and collect evidence: test results, measured times, and what the users say.
2. Say if it is fully met, partly met or not met.
3. Suggest improvements for the next version.
! Testing asks: "Does it work without mistakes?" Evaluation asks: "Does it solve the problem of the users well?"
`;
