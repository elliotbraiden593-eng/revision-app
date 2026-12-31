// "Learn it" pages for Computer Science: data representation, computer organisation, consequences, Big Data and functional programming. How a page is written is explained in js/core/learn.js.
export default String.raw`
# cs:4.5.1.1 ¦ cs4_5_1_1-count
The natural numbers are the numbers for counting. AQA includes $0$.
= $\mathbb{N} = \{0, 1, 2, 3, \ldots\}$
They answer the question "How many?", for example how many people are in a room. There are no negative numbers and no fractions.
How many natural numbers are there from $a$ to $b$, with both included? There are $b - a + 1$. So "less than $20$" means $0$ to $19$, which is $20$ numbers.
In a computer, natural numbers are often stored in unsigned binary. With $n$ bits you can store $0$ to $2^n - 1$.
If you subtract or divide two natural numbers, the result is not always a natural number: $3 - 5$ and $3 \div 5$ are not.
! Do not forget the $0$ when you count natural numbers.

# cs:4.5.1.2 ¦ cs4_5_1_2-sets
The integers are all whole numbers: positive, negative and zero.
= $\mathbb{Z} = \{\ldots, -3, -2, -1, 0, 1, 2, 3, \ldots\}$
They are useful for values that can go below zero, for example a bank balance in pence, or the floors of a building with a basement.
Every natural number is also an integer. If you add, subtract or multiply two integers, the result is always an integer. If you divide them, it often is not.
1. Work out the value first.
2. Ask: is there anything after the decimal point that is not zero?
3. If not, it is an integer. So $11.0$ and $\frac{12}{4}$ are integers.
From $-5$ to $20$ there are $20 - (-5) + 1 = 26$ integers.
! Decide by the value, not by the way it is written. $\sqrt{9}$ is the integer $3$.

# cs:4.5.1.3 ¦ cs4_5_1_3-recurring ¦ 1rrjwuc
A rational number can be written as a fraction of two integers. The bottom number must not be zero.
= $\mathbb{Q} = \left\{\dfrac{p}{q} \;\middle|\; p, q \in \mathbb{Z},\; q \ne 0\right\}$
All integers are rational, because $7 = \frac{7}{1}$. Decimals that stop are rational: $0.75 = \frac{3}{4}$. Decimals that repeat for ever are rational too: $0.333\ldots = \frac{1}{3}$.
To change a recurring decimal into a fraction, for example $x = 0.272727\ldots$:
1. The repeating part has $2$ digits, so multiply by $100$: $100x = 27.2727\ldots$
2. Subtract: $99x = 27$.
3. Divide and simplify: $x = \frac{27}{99} = \frac{3}{11}$.
A computer can store a fraction exactly as two integers.
! A decimal that goes on for ever can still be rational. It depends on whether it repeats.
~ Write the number out: $x = 0.171717\ldots$ The repeating part has $2$ digits.
~ Multiply by $100$: $100x = 17.171717\ldots$
~ Subtract $x$. The parts after the decimal point cancel: $99x = 17$.
~ Divide by $99$: $x = \dfrac{17}{99}$. $17$ is prime and does not divide $99$, so this is the simplest form.
~ $x$ is a fraction of two integers, so it is rational.

# cs:4.5.1.4 ¦ cs4_5_1_4-spot
An irrational number cannot be written as a fraction of two integers. Its decimals never end and never repeat. Examples are $\sqrt{2}$, $\pi$ and $e$.
The square root of a natural number is either a whole number or irrational. So $\sqrt{9} = 3$ is rational, and $\sqrt{10}$ is irrational.
1. Simplify first: $\sqrt{5} \times \sqrt{5} = 5$ is rational.
2. A rational number (not $0$) times an irrational one is irrational: $9\pi$.
3. If you can write it as a fraction or as a repeating decimal, it is rational.
A computer has a limited number of bits. So it can only store an approximation of an irrational number, for example $3.14159$ for $\pi$.
! $\frac{22}{7}$ is only close to $\pi$. It is a rational number itself.

# cs:4.5.1.5 ¦ cs4_5_1_5-measure
The real numbers $\mathbb{R}$ are all numbers on the number line. They are the rational and the irrational numbers together. They are used for measuring, because a length or a time can have any value.
Each set is inside the next one:
= $\mathbb{N} \subset \mathbb{Z} \subset \mathbb{Q} \subset \mathbb{R}$
So $5$ is natural, an integer, rational and real. $-2$ is an integer, rational and real. $\sqrt{2}$ is only irrational and real.
To decide which kind is needed, ask:
- Do I count separate things? Use natural numbers.
- Do I measure something? Use real numbers.
In C# you store real numbers in a <code>double</code>. It has a limited number of bits, so many values are rounded.
! Every integer is a real number, but not every real number is an integer.

# cs:4.5.1.6 ¦ cs4_5_1_6-position
An ordinal number describes a position in an order: first, second, third. It answers the question "Which one?" and not "How many?".
In the ordered list a, b, c, d, the item c has the ordinal number $3$, because it is third.
Programs often begin counting positions at $0$. Then the first item has the index $0$, and the item in position $n$ has the index $n - 1$.
1. Check if the question starts with first ($1$) or with index $0$.
2. Count along the list.
3. For the number of items after a position: total − position. If you are number $13$ of $29$, there are $29 - 13 = 16$ behind you and $12$ in front.
The number of items from position $a$ to $b$, both included, is $b - a + 1$.
! "Third" and index $3$ are not the same place in an array. The third item has index $2$.

# cs:4.5.1.7 ¦ cs4_5_1_7-cardinal
There are two ways of using numbers for quantities.
- Counting: you want to know how many separate things there are. Use natural numbers. Examples: people on a bus, laps of a track.
- Measurement: you want to know the size of something that can change smoothly. Use real numbers. Examples: time, mass, voltage.
A count can be exact. A measurement never is, because every instrument has limited steps. A scale with steps of $0.2$ kg rounds to the nearest step, so the real mass can be up to $0.1$ kg more or less.
1. Ask if half of a unit makes sense.
2. If it does, you measure: real numbers.
3. If it does not, you count: natural numbers.
! Money looks like a real number, but in pence it can be counted. Many programs store it as an integer.

# cs:4.5.2.1 ¦ cs4_5_2_1-convert ¦ rzp7h
We use decimal (base $10$). Computers use binary (base $2$). Hexadecimal (base $16$) has the digits 0–9 and A–F, where A is $10$ and F is $15$. In every base, each place is worth the base times the place on its right.
- Binary to decimal: write $128, 64, 32, 16, 8, 4, 2, 1$ above the bits, and add the values above each $1$.
- Decimal to binary: go from left to right. If the place value fits, write $1$ and subtract it. If not, write $0$.
- Binary to hexadecimal: split into groups of $4$ bits from the right, and write one hexadecimal digit for each group. 1101 1100 is DC.
- Hexadecimal to binary: write $4$ bits for each digit.
- Hexadecimal to decimal: first digit × $16$ + second digit. DC is $13 \times 16 + 12 = 220$.
People use hexadecimal because it is shorter than binary, and it is easy to change into binary. It is used for colours and memory addresses. The computer still stores bits.
! Always write all $4$ bits of a group. 5 is 0101, not 101.
~ $160$ to binary: $128$ fits, so write 1. $160 - 128 = 32$ is left.
~ $64$ does not fit: 0. $32$ fits: 1, and $0$ is left. All other bits are 0. The result is 10100000.
~ 11110111 to hexadecimal: split it into 1111 and 0111. 1111 is $15$, which is F. 0111 is $7$. The result is F7.
~ B4 to denary: B is $11$. $11 \times 16 + 4 = 176 + 4 = 180$.

# cs:4.5.3.1 ¦ cs4_5_3_1-patterns
A bit is the smallest piece of information: $0$ or $1$. A byte is $8$ bits.
Each extra bit doubles the number of patterns.
= $n \text{ bits give } 2^n \text{ different patterns}$
So $1$ bit gives $2$, $3$ bits give $8$, and a byte gives $256$ patterns.
How many bits are needed for a number of things?
1. Write the powers of $2$: $2, 4, 8, 16, 32, 64, 128, 256, \ldots$
2. Take the first one that is at least as large as the number of things.
3. Its power is the number of bits. For $13$ weapons: $16 = 2^4$, so $4$ bits.
! With $n$ bits there are $2^n$ patterns, but the largest number is $2^n - 1$, because the first pattern stands for $0$.

# cs:4.5.3.2 ¦ cs4_5_3_2-convert
Large amounts of data need prefixes. There are two systems.
- Decimal: kilo (k) $= 10^3$, mega (M) $= 10^6$, giga (G) $= 10^9$, tera (T) $= 10^{12}$
- Binary: kibi (Ki) $= 2^{10}$, mebi (Mi) $= 2^{20}$, gibi (Gi) $= 2^{30}$, tebi (Ti) $= 2^{40}$
$1$ KiB is $1024$ bytes, and $1$ kB is $1000$ bytes. The gap becomes larger with larger prefixes: $1$ TiB is about $10\%$ more than $1$ TB.
A small b is a bit and a capital B is a byte.
1. Change the amount into bytes (or bits): multiply by the value of the prefix.
2. If needed, change bytes to bits ($\times 8$) or bits to bytes ($\div 8$).
3. Divide by the value of the new prefix.
! Internet speeds are usually in megabits per second and file sizes in megabytes. Do not forget the $8$.

# cs:4.5.4.1 ¦ b-unsigned|b2d
Unsigned binary stores numbers without a minus sign. Each bit has a place value that is a power of $2$. For $8$ bits these are $128, 64, 32, 16, 8, 4, 2, 1$.
= $\text{range with } n \text{ bits: } 0 \text{ to } 2^n - 1$
So $8$ bits store $0$ to $255$.
Binary to decimal:
1. Write the place values above the bits.
2. Add the values that have a $1$ below them.
Decimal to binary:
1. Find the largest place value that fits, and write $1$ there.
2. Subtract it.
3. Go on with the rest. Write $0$ where the place value does not fit.
All numbers in this format are positive or zero. So the same number of bits reaches twice as far as in a signed format.
! Fill up with zeros at the left if a fixed number of bits is asked for.

# cs:4.5.4.2 ¦ b-add|two ¦ 10a4ae
Adding in binary works like adding in decimal, but you carry at $2$ and not at $10$.
- $0 + 0 = 0$
- $0 + 1 = 1$
- $1 + 1 = 10$, so write $0$ and carry $1$
- $1 + 1 + 1 = 11$, so write $1$ and carry $1$
Start at the right and go to the left.
Multiplying:
1. For each $1$ in the second number, write the first number, moved to the left by the place of this $1$.
2. For each $0$, write nothing (or zeros).
3. Add the rows.
$1101 \times 11$: the rows are $1101$ and $11010$, and their sum is $100111$. Check: $13 \times 3 = 39$.
! If there is a carry out of the last bit, the result does not fit. This is an overflow. Check your answer by changing the numbers into decimal.
~ Go from right to left. Column 1: $1 + 0 = 1$. Write 1.
~ Column 2: $1 + 1 = 10$. Write 0, carry 1.
~ Column 3: $0 + 1 + 1 = 10$. Write 0, carry 1.
~ Column 4: $1 + 1 + 1 = 11$. Write 1, carry 1.
~ Column 5: $0 + 1 + 1 = 10$. Write 0, carry 1.
~ Column 6: $0 + 0 + 1 = 1$. Write 1.
~ Column 7: $1 + 0 = 1$. Column 8: $0 + 0 = 0$. The result is 01101001.

# cs:4.5.4.3 ¦ b-twos|encode
Two's complement stores positive and negative integers. The first bit has a negative place value. With $8$ bits, the values are $-128, 64, 32, 16, 8, 4, 2, 1$.
= $\text{range with } n \text{ bits: } -2^{n-1} \text{ to } 2^{n-1} - 1$
A number that starts with $1$ is negative.
To read a number: add the place values, with the first one negative. $1111\,1101$ is $-128 + 64 + 32 + 16 + 8 + 4 + 1 = -3$.
To write a negative number:
1. Write the positive number in binary with all bits.
2. Swap every bit ($0$ and $1$).
3. Add $1$.
Subtraction becomes addition: for $67 - 14$ calculate $67 + (-14)$, and ignore a carry out of the first bit. This is why processors use it: one circuit can add and subtract.
! Write the leading zeros before you swap the bits. $5$ in $8$ bits is $0000\,0101$.

# cs:4.5.4.4 ¦ b-fixed|b2d
Numbers with a fractional part need places after the binary point: $\frac{1}{2}, \frac{1}{4}, \frac{1}{8}, \ldots$
In fixed point, the point stays in one place. With 0110.1100 you read $4 + 2 + \frac{1}{2} + \frac{1}{4} = 6.75$.
In floating point, the number has two parts, like $1.5 \times 10^3$ in standard form:
= $\text{value} = \text{mantissa} \times 2^{\text{exponent}}$
The mantissa gives the digits, and the exponent says how far the point moves. Both are in two's complement here.
To read a floating point number:
1. Find the exponent as a decimal number.
2. Write the mantissa with its point after the first bit.
3. Move the point: to the right for a positive exponent, to the left for a negative one.
4. Read the result. If the mantissa starts with $1$, the number is negative.
Example: mantissa 0.1100, exponent 0011. The exponent is $3$, so 0.1100 becomes 0110.0, which is $6$.
! For a negative mantissa, the first bit has the value $-1$ before you move the point.

# cs:4.5.4.5 ¦ b-closest|recurring
Some fractions cannot be stored exactly in binary, however many bits you use. $\frac{1}{3}$ has the same problem in decimal: $0.3333\ldots$ never ends. In binary this already happens with $0.1$ and $0.7$.
A fraction can be exact only if its bottom number is a power of $2$ after simplifying. $\frac{3}{8}$ is exact, but $\frac{1}{10}$ is not.
To change a decimal fraction into binary:
1. Multiply it by $2$.
2. The whole part ($0$ or $1$) is the next bit.
3. Go on with the fractional part.
4. Stop when it is $0$, or when you have enough bits.
For $0.7$: $1.4 \to 1$, $0.8 \to 0$, $1.6 \to 1$, $1.2 \to 1$, $0.4 \to 0$, … It repeats.
Because the bits are cut off or rounded, small errors appear. They can add up in long calculations.
! Never test real numbers with <code>==</code>. Test if they are close enough.

# cs:4.5.4.6 ¦ b-error|given
When a value is stored with limited accuracy, there is an error. You can describe its size in two ways.
- Absolute error: the difference between the true value and the stored value, without a sign.
- Relative error: the absolute error divided by the true value. It is often given in percent.
= $\text{relative error} = \dfrac{\text{absolute error}}{\text{true value}} \times 100\%$
Example: true $18.9$ g, stored $18.7$ g. The absolute error is $0.2$ g. The relative error is $\frac{0.2}{18.9} \times 100 = 1.06\%$.
1. Subtract, and leave out a minus sign.
2. Divide by the true value, not by the stored one.
3. Multiply by $100$ for a percentage.
The same absolute error can be serious for a small number and unimportant for a large one. An error of $2$ mm matters for a screw, but not for a bridge.
! The absolute error has a unit. The relative error has none.

# cs:4.5.4.7 ¦ b-range|maxpos
The bits of a floating point number are shared between the mantissa and the exponent.
- More bits for the mantissa: better precision, so more exact digits.
- More bits for the exponent: a larger range, so larger and smaller numbers are possible.
If the total number of bits stays the same, one gets better and the other gets worse.
To find the largest positive number:
1. Mantissa: $0$ followed by all ones, for example 0.1111.
2. Exponent: the largest one, $0$ followed by all ones, for example 011.
3. Calculate mantissa × $2^{\text{exponent}}$. Here: $\frac{15}{16} \times 2^3 = 7.5$.
Compared with fixed point: floating point has a much larger range for the same number of bits. Fixed point has steps of the same size everywhere and is faster to calculate with.
! The exponent is in two's complement. The largest exponent with $3$ bits is $3$ (011), not $7$.

# cs:4.5.4.8 ¦ b-norm|pos
You can write $0.5$ as $0.05 \times 10^1$ or $0.5 \times 10^0$. In the same way, one number can have many mantissas and exponents. Normalisation chooses one standard form. It gives two advantages:
- The best precision for the given number of bits, because no bits are wasted.
- Only one form for each number, so numbers are easy to compare.
How to see it: the first two bits of the mantissa are different.
- Positive: it starts with 01.
- Negative: it starts with 10.
To normalise:
1. Move the bits of the mantissa to the left until the first two bits are different. Fill up with zeros on the right.
2. Count the moves.
3. Subtract this number from the exponent.
Example: 0.0011 with the exponent $4$. Move by $2$ places: 0.1100, exponent $2$.
! Moving the bits to the left makes the mantissa larger. So the exponent must become smaller.

# cs:4.5.4.9 ¦ b-overflow|twos
A format has limits. A result can be outside them in two ways.
- Overflow: the number is too large (or too far below zero) for the number of bits.
- Underflow: the number is so close to $0$ that it cannot be stored. It becomes $0$.
Overflow in two's complement gives a completely wrong result. In $8$ bits, $100 + 50$ gives $-106$, because the first bit becomes $1$.
How to see an overflow when you add:
1. Two positive numbers give a negative result, or
2. two negative numbers give a positive result.
If the signs are different, there cannot be an overflow.
Underflow happens with floating point numbers, for example when you multiply many very small numbers. It is dangerous if you divide by the result afterwards, because you divide by $0$.
! Underflow is not "a very negative number". That is an overflow. Underflow is about being too close to zero.

# cs:4.5.5.1 ¦ cs4_5_5_1-digit
The number $7$ and the character <code>'7'</code> are not the same in memory. The number is stored in pure binary: 0000 0111. The character is stored as its code. In ASCII, <code>'0'</code> has the code $48$, so <code>'7'</code> has $48 + 7 = 55$, which is 0011 0111.
= $\text{digit} = \text{code} - 48$
The number $205$ as characters needs three codes, so $3$ bytes. As a pure binary integer, one byte is enough.
To change a string of digits into a number:
1. Begin with value $= 0$.
2. For each character: value $=$ value $\times 10 +$ (code $- 48$).
For "205": $2$, then $20$, then $205$.
You can calculate only with the pure binary form. The character form is used for input, output and text files.
! As strings, "10" comes before "9", because the first characters are compared.

# cs:4.5.5.2 ¦ cs4_5_5_2-codes
A computer stores only numbers. A character set gives each character a code.
- ASCII uses $7$ bits, so it has $128$ codes. This is enough for English letters, digits and signs. Extended versions use $8$ bits.
- Unicode has codes for the characters of nearly all languages, and for emojis. It was introduced because ASCII is too small, and because different countries used different $8$-bit sets. Then a text could look wrong on another computer.
In many files, Unicode needs more bytes per character, so files can be larger. The first $128$ codes of Unicode are the same as in ASCII.
Letters have codes in order: A is $65$, B is $66$. a is $97$.
1. To find the code of a letter, count from A or a: the code of D is $65 + 3 = 68$.
2. A small letter has the code of the capital letter $+ 32$.
! For the fourth letter you add $3$, not $4$.

# cs:4.5.5.3 ¦ cs4_5_5_3-checkdigit
Bits can change when data is sent or typed. Extra data helps to find such errors.
- Parity bit: one extra bit, so that the number of ones is always even (even parity) or odd (odd parity). It finds one wrong bit, but not two.
- Majority voting: each bit is sent three times. The receiver takes the value that appears most often. It can correct a single error in a group, but needs three times as many bits.
- Checksum: a value is calculated from a block of data and sent with it. The receiver calculates it again. If the two are different, the block is sent again.
- Check digit: an extra digit at the end of a number, such as on a barcode. It is calculated from the other digits, and finds typing mistakes.
To check a check digit:
1. Multiply each digit by its weight.
2. Add the results.
3. Use the rule in the question, usually with MOD $10$ or MOD $11$.
! Finding an error is not the same as correcting it. Of these methods, only majority voting can correct.

# cs:4.5.6.1 ¦ cs4_5_6_1-meaning
In memory there are only bits. The same bits 0100 0001 can be the number $65$, the letter A, a shade of grey or part of a sound. The program decides what they mean.
- Text: each pattern is the code of a character.
- Picture: each pattern is the colour of one pixel.
- Sound: each pattern is the height of the sound wave at one moment.
- Program: each pattern is an instruction for the processor.
A file often starts with some bytes that say what kind of file it is and how to read it. This is part of the metadata. If you open a photo with a text editor, the editor treats the colours as characters, and you see strange signs.
1. Read what kind of data the question says it is.
2. Split the bits into groups of the right size.
3. Change each group with the right rule.
! You cannot tell from the bits alone what they mean.

# cs:4.5.6.2 ¦ cs4_5_6_2-which
Analogue data changes smoothly and can have any value. Sound in the air, temperature and light are analogue. An analogue signal, such as the voltage from a microphone, changes smoothly too.
Digital data has separate steps. It is made of bits, so only certain values are possible. A digital signal jumps between fixed levels.
Digital has these advantages:
- It can be copied again and again without losing quality.
- Small noise does not matter, because $0$ and $1$ can still be told apart.
- Computers can store, change and compress it.
To store analogue data, a computer measures it at regular times. This is called sampling. Some detail between the measurements is lost.
1. Ask if values between two steps are possible.
2. If they are, it is analogue. If not, it is digital.
! A clock with hands is analogue, and a clock with figures is digital. The time itself is analogue.

# cs:4.5.6.3 ¦ cs4_5_6_3-which
The real world is analogue, and computers are digital. You need converters between them.
- ADC (analogue to digital converter): input. It measures an analogue signal at regular times and writes each value as a binary number. Used with microphones and sensors.
- DAC (digital to analogue converter): output. It reads the numbers and makes a voltage of the right size for each. Used with loudspeakers.
The path of a sound:
1. A microphone turns the sound wave into an analogue voltage.
2. An ADC samples it and gives bits.
3. The computer stores the bits.
4. A DAC turns the bits into a voltage.
5. A loudspeaker makes sound from it.
An ADC with $n$ bits has $2^n$ levels. More bits give smaller steps, so the values are more exact.
! Think about the direction: into the computer is ADC, out of it is DAC.

# cs:4.5.6.4 ¦ cs4_5_6_4-size
A bitmap picture is a grid of small squares, called pixels. Each pixel has one colour, stored as a binary number.
- Size in pixels: width × height. This is sometimes called the resolution.
- Resolution can also mean dots per inch (dpi): how close the pixels are to each other.
- Colour depth: the number of bits for each pixel. With $n$ bits there are $2^n$ colours.
= $\text{size in bits} = \text{width} \times \text{height} \times \text{colour depth}$
1. If you have the number of colours, find the bits first: $256 = 2^8$, so $8$ bits.
2. Multiply width × height × bits.
3. Divide by $8$ for bytes.
The real file is a bit larger, because it also has metadata such as the width, the height and the colour depth.
More pixels or a greater colour depth give a better picture, but a larger file.
! $256$ colours means $8$ bits for each pixel, not $256$ bits.

# cs:4.5.6.5 ¦ cs4_5_6_5-read
A vector graphic does not store pixels. It stores a list of objects, such as lines, circles and rectangles, with their properties.
Examples of properties:
- circle: centre, radius, fill colour, line colour, line width
- rectangle: position of the corner, width, height, fill colour
- line: start point, end point, colour, width
The computer reads the list and draws the objects. It can draw them at any size, so the picture stays sharp when you make it larger.
1. Read which properties are given for each object, and in which order.
2. Sketch the axes. On a screen, $y$ usually increases down the page.
3. Draw the objects in the order of the list. A later object covers an earlier one.
! The list does not store what is inside a shape point by point. To change the colour of a circle, you change only one property.

# cs:4.5.6.6 ¦ cs4_5_6_6-choose
Both formats store pictures, but they are good for different things.
- Vector: stays sharp at every size. Files are small for simple pictures. Each object can be changed on its own. Good for logos, maps, diagrams and fonts.
- Bitmap: can show any picture with fine changes of colour. Every pixel can be edited. Good for photographs and paintings.
A bitmap looks blocky when you make it larger, because the pixels become visible. A photograph is not suitable for vector graphics, because it would need a huge number of objects.
The size of a bitmap depends on the number of pixels and the colour depth, and not on what is in the picture. The size of a vector graphic depends on the number of objects and their properties.
1. Ask if the picture is made of simple shapes.
2. Ask if it must be shown in different sizes.
3. Two times yes: choose vector.
! Give a reason that fits the picture in the question. "It is better" earns nothing.

# cs:4.5.6.7 ¦ cs4_5_6_7-size
Sound is a wave. To store it, the computer measures its height (amplitude) many times each second.
- Sampling rate: the number of samples per second, in hertz (Hz).
- Sample resolution: the number of bits for each sample.
= $\text{size in bits} = \text{sampling rate} \times \text{sample resolution} \times \text{time in seconds}$
For stereo, multiply by $2$, because there are two channels.
1. Change the time into seconds.
2. Multiply the three numbers.
3. Divide by $8$ for bytes.
A higher rate or resolution sounds closer to the original, but the file is larger.
Nyquist's theorem: the sampling rate must be at least twice the highest frequency in the sound. People hear up to about $20\,000$ Hz, so music is often recorded with $44\,100$ Hz.
! For Nyquist you need the highest frequency, not the average. Then multiply by $2$.

# cs:4.5.6.8 ¦ cs4_5_6_8-messages
MIDI does not store sound. It stores instructions for making music, like written music for a computer. Each instruction is an event message.
A message can say:
- note on or note off, with a time,
- which note (pitch) and how loud it is (velocity),
- which channel or instrument plays it.
The computer or keyboard then makes the sound itself.
Advantages compared with a recording:
- The file is much smaller.
- You can change single notes, the speed or the instrument.
- There is no background noise.
Disadvantages: it cannot store a singer or other real sounds, and it can sound different on another device.
To find how long a note lasts, subtract the time of its note on message from the time of its note off message.
! Do not say that MIDI "samples" or "records" the sound. It has no samples.

# cs:4.5.6.9 ¦ cs4_5_6_9-rle
Compression makes a file smaller. Then it needs less space and can be sent faster.
- Lossless: the original can be rebuilt exactly. Needed for text and programs.
- Lossy: some details are removed for ever. The file is much smaller. Used for photos, music and films, where people hardly notice.
Two lossless methods:
- Run length encoding (RLE): a run of the same value is stored once with its length. AAAAB becomes 4A1B. Good for pictures with large areas of one colour.
- Dictionary-based: words or patterns that appear often are stored once in a dictionary, and each one is replaced by a short number. The dictionary must be stored too.
Calculations:
1. Size reduction in percent: $\dfrac{\text{old} - \text{new}}{\text{old}} \times 100$.
2. For RLE: number of runs × (bits for the length + bits for the value).
! RLE can make a file larger. ABCD becomes 1A1B1C1D.

# cs:4.5.6.10 ¦ cs4_5_6_10-caesar ¦ 6ebgwr
Encryption changes a message (plaintext) with a key into a form that others cannot understand (ciphertext).
Caesar cipher: move each letter along the alphabet by the same number of places. With the key $3$, A becomes D and Z becomes C. To decrypt, move back. It is easy to break: there are only $25$ keys, and the most common letter in the ciphertext probably stands for E.
Vernam cipher: combine each bit of the plaintext with a bit of the key by XOR. The same bits give $0$, and different bits give $1$. If you do XOR with the key again, you get the plaintext back.
The Vernam cipher has perfect security if the key
- is truly random,
- is at least as long as the message,
- is used only once and kept secret.
All other ciphers can be broken in theory, with enough time and ciphertext. They only have computational security: breaking them would take too long in practice.
! The problem with Vernam is sharing the key safely, because it is as long as the message.
~ Number the letters: A is $0$, B is $1$, up to Z, which is $25$.
~ W is $22$. $22 + 13 = 35$. This is past $25$, so subtract $26$: $9$ is J.
~ I is $8$: $21$ is V. Z is $25$: $38 - 26 = 12$ is M. A is $0$: $13$ is N. R is $17$: $30 - 26 = 4$ is E. D is $3$: $16$ is Q. The result is JVMNEQ.
~ To decrypt, subtract $12$. E is $4$: $4 - 12 = -8$. Add $26$: $18$ is S. Do the same for each letter. The result is SEND THE PLANS.
~ A shift of $26$ changes nothing, so an attacker has only $25$ shifts to try.

# cs:4.7.1.1 ¦ cs4_7_1_1-which
Inside a computer, these parts work together:
- Processor: carries out instructions.
- Main memory: holds the programs and data in use.
- I/O controllers: connect devices such as a keyboard, a disk or a screen.
They are joined by buses, which are sets of parallel wires.
- Address bus: carries the address of the memory location. It goes one way, from the processor. More lines mean that more locations can be reached: $n$ lines give $2^n$ addresses.
- Data bus: carries data and instructions, in both directions. More lines mean more bits in one transfer.
- Control bus: carries signals such as "read", "write", the clock and interrupts.
Two architectures:
- von Neumann: one memory for instructions and data, with the same bus. Used in general computers.
- Harvard: separate memories and buses for instructions and data, so both can be fetched at the same time. Used in small embedded systems and in digital signal processing.
! An instruction is fetched over the data bus. The address bus carries only addresses.

# cs:4.7.2.1 ¦ cs4_7_2_1-order
The first computers had to be rewired for a new task. The stored program concept changed this:
- The machine code of a program is stored in main memory, like data.
- The processor fetches the instructions one after another and executes them. It carries out arithmetic and logical operations.
So one computer can do many different jobs. To change the job, you load another program into memory. No wiring is changed.
Because a program is stored as bits, other programs can work with it as data. A compiler writes a program, and an operating system copies one from the disk.
To find the address of an instruction when each has $k$ bytes:
1. The first is at the start address.
2. The $n$th is at start $+ (n - 1) \times k$.
! A program on the disk is not running. It must be copied into main memory first.

# cs:4.7.3.1 ¦ ne4_7_3_1-which
The processor has these parts:
- Arithmetic logic unit (ALU): calculates and compares.
- Control unit: decodes instructions and tells the other parts what to do.
- Clock: gives the regular signal that keeps everything in step.
- Registers: very fast storage for single values inside the processor.
General-purpose registers hold values for the program. The special (dedicated) registers have fixed jobs:
- Program counter (PC): the address of the next instruction.
- Current instruction register (CIR): the instruction that is being carried out now.
- Memory address register (MAR): the address in memory to read from or write to.
- Memory buffer register (MBR): the data that was just read, or that will be written.
- Status register (SR): single bits that describe the last result, for example zero, negative, carry or overflow.
! The MAR holds an address, and the MBR holds the content. Learn them as a pair.

# cs:4.7.3.2 ¦ cs4_7_3_2-trace
The processor does the same thing again and again: fetch an instruction, decode it, execute it.
Fetch:
1. The content of the PC is copied to the MAR.
2. The address goes along the address bus, and the memory sends the content of this location back on the data bus to the MBR.
3. The PC is increased by $1$, so that it points to the next instruction.
4. The content of the MBR is copied to the CIR.
Decode:
5. The control unit reads the instruction in the CIR and splits it into opcode and operand.
Execute:
6. The instruction is carried out. If data is needed from memory, it is fetched. The ALU calculates, and the result goes to a register or to memory.
In short form: MAR ← [PC]; MBR ← [Memory]; PC ← [PC] + 1; CIR ← [MBR].
A jump puts a new address into the PC.
! The PC is increased during the fetch stage, not at the end. So during execution it already points to the next instruction.

# cs:4.7.3.3 ¦ cs4_7_3_3-bits
A processor understands only machine code. The instruction set is the list of all instructions that a kind of processor can carry out. Different kinds have different sets, so a program for one often does not run on another.
Each instruction has two parts:
- Opcode: the operation, for example add or load. It can include some bits for the addressing mode.
- Operand: the data for it: a value, a memory address or a register.
The number of bits sets the limits:
1. Opcode with $n$ bits: up to $2^n$ different operations.
2. Operand with $m$ bits: values from $0$ to $2^m - 1$, or $2^m$ addresses.
If the length of an instruction is fixed, more bits for the opcode leave fewer bits for the operand.
Typical groups of instructions: moving data (load, store), arithmetic (add, subtract), comparing and jumping (branch), and logic (AND, OR, shift).
! $4$ bits give $16$ operations, but the largest operand with $4$ bits is $15$.

# cs:4.7.3.4 ¦ cs4_7_3_4-modes
The operand of an instruction can mean two things.
- Immediate addressing: the operand is the value itself. <code>MOV R1, #5</code> puts the number $5$ into R1.
- Direct addressing: the operand is the address where the value is stored. <code>LDR R1, 5</code> puts the content of memory location $5$ into R1.
In AQA assembly language, <code>#</code> marks a value.
Immediate is faster, because the memory does not have to be read again. It is used for constants. Direct is used for variables, because the value in memory can change while the program runs.
1. Look for the <code>#</code>.
2. If it is there, use the number.
3. If not, look into the memory table at this address.
! With direct addressing, the answer is what is stored at the address. It is not the address itself.

# cs:4.7.3.5 ¦ cs4_7_3_5-straight
Assembly language has one short word for each machine instruction. In AQA's version (the list is given in the exam):
- <code>LDR R1, 100</code>: load from memory location $100$ into R1. <code>STR R1, 100</code>: store R1 there.
- <code>MOV R1, #3</code>: put a value into R1.
- <code>ADD R1, R2, #4</code>: R1 = R2 + 4. <code>SUB</code> works the same way.
- <code>CMP R1, #10</code>: compare. After it comes <code>BEQ</code>, <code>BNE</code>, <code>BGT</code> or <code>BLT</code> with a label: jump if equal, not equal, greater or less.
- <code>B label</code>: always jump.
- <code>AND</code>, <code>ORR</code>, <code>EOR</code>, <code>MVN</code>: logic with bits. <code>LSL</code> and <code>LSR</code>: move the bits to the left or right.
- <code>HALT</code>: stop.
To trace a program:
1. Make a column for each register and each memory location that is used.
2. Do one line at a time.
3. At a jump, go to the label. A loop is a jump backwards.
Moving bits left by $1$ doubles a number. Moving right by $1$ halves it, without the remainder.
! In <code>ADD R1, R2, #4</code> the result goes into the first register. R2 does not change.

# cs:4.7.3.6 ¦ xk4_7_3_6-steps
An interrupt is a signal to the processor that something needs attention, for example a key was pressed, a printer has no paper, or a program divided by zero. Without interrupts, the processor would have to ask each device again and again.
The processor checks for interrupts at the end of each Fetch-Execute cycle. If there is one:
1. The contents of the registers are saved on the stack. This is called the volatile environment.
2. The source of the interrupt is found, and the right interrupt service routine (ISR) is loaded. Its address goes into the PC.
3. The ISR runs.
4. The saved contents are put back into the registers.
5. The first program carries on as if nothing had happened.
Interrupts have priorities. A more important one can interrupt the ISR of a less important one. Then the registers are saved again.
! The registers are saved because the ISR uses the same registers. Without this, the first program would continue with wrong values.

# cs:4.7.3.7 ¦ cs4_7_3_7-factor
Several things decide how fast a processor works.
- Clock speed: more cycles per second, so more instructions per second.
- Number of cores: several instructions can be carried out at the same time, if the program can be split up.
- Cache: a small and very fast memory for data and instructions that are used often. The slower main memory is needed less.
- Word length: the processor can work with more bits in one operation.
- Data bus width: more bits are moved in one transfer.
- Address bus width: more memory can be used. This helps if there was too little memory before.
To calculate with the clock:
1. $1$ GHz is $10^9$ cycles per second.
2. Instructions per second = clock speed ÷ cycles for each instruction.
3. Time = number of instructions ÷ instructions per second.
! Two cores do not make every program twice as fast. Parts that must wait for each other cannot run at the same time.

# cs:4.7.4.1 ¦ cs4_7_4_1-device
You need to know how four devices work.
- Barcode reader: it shines light on the bars. White spaces reflect more light than black bars. A sensor measures the light, and this gives a signal that is changed into the digits. A check digit finds errors.
- Digital camera: the lens focuses the light on a sensor with a grid of tiny light detectors. Each one turns light into an electrical signal. Filters separate red, green and blue. An ADC changes the signals into numbers, one set for each pixel.
- Laser printer: a drum gets an electric charge. A laser removes the charge in the pattern of the page. Toner sticks to the drum in this pattern, is moved to the paper, and is fixed with heat and pressure.
- RFID: a tag has a chip and an antenna. The reader sends radio waves. A passive tag gets its energy from them and sends back its data. No line of sight is needed.
For a choice between devices, compare speed, cost, distance, and whether the item must be seen.
! For "describe how it works", write the steps in order. Every correct step earns a mark.

# cs:4.7.4.2 ¦ cs4_7_4_2-compare
Main memory loses its content when the power is off. Secondary storage keeps programs and data.
- Hard disk (magnetic): spinning platters with a thin magnetic layer. A head moves over the tracks and reads or writes the magnetic direction. Large and cheap, but with moving parts, so it is slower and sensitive to shocks.
- Optical disk (CD, DVD, Blu-ray): a laser shines on a spiral track with pits and lands. It measures the reflected light. A change between pit and land stands for a $1$. Cheap to copy and easy to post, but slow and small.
- Solid-state disk (SSD): electric charge is trapped in memory cells (NAND flash), and a controller manages them. No moving parts, so it is fast, silent and robust. It costs more for each gigabyte, and data is deleted in whole blocks.
Compare: capacity, speed, cost, latency (the wait before data arrives), and how robust it is.
1. Read what matters in the situation.
2. Choose, and give two reasons that fit.
! Both sides of a change matter on an optical disk. A pit alone does not stand for $1$ or $0$.

# cs:4.8.1 ¦ xk4_8_1-legal
Software affects people. In the exam you discuss a situation, often a long answer about four areas.
- Moral and ethical: is it right? Is it fair to everyone? Who is responsible if a program makes a wrong decision?
- Legal: is it allowed? Data protection law controls personal data, the Computer Misuse Act is against hacking, and copyright law protects software and media.
- Cultural: how does it change the way people live, work and talk to each other? Do some groups have no access?
Computers can collect, store and analyse huge amounts of data. This makes monitoring people easy. A program also contains the ideas and values of the people who made it, and it can be used by millions.
For a long answer:
1. Name a point about the situation.
2. Explain who is affected and how.
3. Give the other side.
4. Finish with a conclusion that follows from your points.
! Legal and ethical are different. Something can be legal and still be unfair.

# cs:4.11.1 ¦ cs4_11_1-vs
Big Data is data that does not fit into the usual containers. It has three features.
- Volume: there is too much for one server.
- Velocity: it arrives very fast, all the time, and often needs an answer within milliseconds or seconds.
- Variety: it has many forms, such as text, pictures and sensor data. It does not fit into the rows and columns of a relational database.
The lack of structure is the most difficult part. Machine learning is used to find patterns in it.
The work is shared between many servers. Functional programming fits well: data is never changed, a function has no side effects, and map and reduce can run on different servers at the same time.
In the fact-based model, each fact is stored once with a timestamp and is never changed. New facts are added. You can always find what was true at an earlier time.
A graph schema shows the structure: nodes are the things, edges are the relationships, and both can have properties.
! To find the current value in a fact-based model, take the fact with the latest timestamp. Do not delete older ones.

# cs:4.12.1.1 ¦ cs4_12_1_1-signature
In functional programming, a program is made of functions. A function has a type:
= $f : A \to B$
This says that $f$ takes an argument from $A$ and gives a result in $B$.
- $A$ is the domain, the set of the inputs.
- $B$ is the co-domain, the set from which the outputs are chosen. Not every member of $B$ has to be used.
For example, a function that tests whether an integer is even has the type integer → Boolean. A function for the length of a string has the type string → integer.
1. Ask what kind of value goes in. This is the domain.
2. Ask what kind of value comes out. This is the co-domain.
Each member of the domain gives exactly one result. Two different inputs may give the same result.
! The co-domain is all possible outputs of that type. It can be larger than the set of results that really appear.

# cs:4.12.1.2 ¦ cs4_12_1_2-apply
In a functional language, a function is a first-class object. It can be used like any other value, such as a number. A first-class object can:
- be an argument of a function,
- be the result of a function,
- appear in an expression,
- be assigned to a variable.
So you can write a function that takes another function. In C#:
<pre class="code">int Twice(Func&lt;int, int&gt; f, int x)⏎{⏎    return f(f(x));⏎}</pre>
If $f$ adds $3$, then <code>Twice(f, 10)</code> gives $16$.
1. Find out which function is passed in.
2. Replace the letter $f$ by it.
3. Work from the inside to the outside.
! <code>f</code> is the function itself. <code>f(4)</code> is its result, a number. A question about types often tests this difference.

# cs:4.12.1.3 ¦ cs4_12_1_3-apply
Function application means giving a function its arguments. The result is a value. In functional languages you often write it without brackets: <code>f 3</code> is the same as $f(3)$.
<pre class="code">f x = 5 * x - 1⏎f 3 = 5 * 3 - 1 = 14</pre>
Application is done before the other operations. So <code>f 3 + 2</code> means $(f(3)) + 2$. For $f(5)$ you need brackets: <code>f (3 + 2)</code>.
1. Replace the parameter by the argument everywhere.
2. Calculate.
3. For <code>f (f 3)</code> begin with the inner one: $f(3) = 14$, and then $f(14) = 69$.
A function such as add takes two numbers. You can see them as one argument, a pair: add has the type (integer × integer) → integer, and add(3, 4) gives $7$. The cross means a pair, not a multiplication.
! Work out brackets first. <code>f 3 + 2</code> and <code>f (3 + 2)</code> give different results.

# cs:4.12.1.4 ¦ cs4_12_1_4-partial
Take a function with two arguments. If you give it only the first one, you get a new function that waits for the second. This is called partial application.
<pre class="code">add : integer → integer → integer⏎add x y = x + y⏎addFive = add 5</pre>
<code>addFive</code> is a function with the type integer → integer. <code>addFive 3</code> gives $8$.
The type integer → integer → integer is read as integer → (integer → integer): it takes one integer and returns a function.
1. Fill in the arguments that you have, from the left.
2. Remove them from the left of the type. What is left is the type of the result.
3. If an arrow is left, the result is still a function.
This is useful for making special functions from a general one, for example to use with map.
! The first argument is filled first. With <code>minus x y = x - y</code>, <code>minus 10</code> means "$10$ minus something", not "something minus $10$".

# cs:4.12.1.5 ¦ cs4_12_1_5-compose
Composition joins two functions into one new function. The output of the first is the input of the second.
= $(g \circ f)(x) = g(f(x))$
If $f : A \to B$ and $g : B \to C$, then $g \circ f : A \to C$. The output type of $f$ must be the input type of $g$.
Example: $f(x) = x + 2$ and $g(x) = x^3$. Then $(g \circ f)(1) = g(3) = 27$. The other way round, $(f \circ g)(1) = f(1) = 3$.
1. Read from right to left: the function next to $x$ goes first.
2. Work out its result.
3. Put this result into the other function.
To check if a composition is possible, write the types in the order in which the functions are used, and compare the types in the middle.
! $g \circ f$ means $f$ first. This is the opposite of the order in which you read.

# cs:4.12.2.1 ¦ cs4_12_2_1-mapfilter
A higher-order function takes a function as an argument, or returns a function, or both. Three of them are used all the time with lists.
- map: applies a function to each item. The list keeps its length. map double [1, 2, 3] = [2, 4, 6]
- filter: keeps only the items for which a test is true. filter even [1, 2, 3, 4] = [2, 4]
- fold (or reduce): combines all items into one value, with a function and a start value. fold (+) 0 [1, 2, 3] = 6
A fold in small steps: $0 + 1 = 1$, then $1 + 2 = 3$, then $3 + 3 = 6$.
When they are combined:
1. Begin with the innermost brackets.
2. Write the whole list after each step.
3. Do the fold last. Its result is one value, not a list.
In C# they are called Select, Where and Aggregate.
! filter does not change the items. It only leaves some of them out.

# cs:4.12.3.1 ¦ cs4_12_3_1-operations
In functional programming, a list is made of a head and a tail. The head is the first item. The tail is the list of all other items. For [4, 7, 9] the head is $4$ and the tail is [7, 9].
You need to know these operations:
- head and tail of a list
- test if a list is empty: []
- length of a list
- make an empty list
- prepend: put an item at the front. 4 : [7, 9] = [4, 7, 9]
- append: put an item at the end. [4, 7] ++ [9] = [4, 7, 9]
A function can go through a list with recursion: do something with the head, and call itself with the tail. The empty list is the base case.
1. Work from the inside to the outside.
2. Write the list after each operation.
! The head is an item, but the tail is always a list. The tail of [5] is the empty list [], and the head of [] does not exist.
`;
