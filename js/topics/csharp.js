// C# programming tasks for 4.5.4. Every solution is compiled and run by tests/csharp.sh.
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const pre = s => `<pre class="code">${esc(s.trim())}</pre>`;
export const K = (id, ref, level, title, stem, example, starter, code, tests, marks, hints, explain, mistake) => ({
  id: `cs-code-${id}`, subject: 'cs', topic: `cs:${ref}`, title, theory: true, calc: false, contexts: ['plain'], csharp: { code, tests },
  variants: [{ id: 'q', level, marks: marks.length }],
  make: () => ({ params: {}, rawText: true, stem: `${stem}${example ? `<table class="egs"><tr><th>Call</th><th>Result</th></tr>${example.map(e => `<tr><td><code>${esc(e[0])}</code></td><td><code>${esc(e[1])}</code></td></tr>`).join('')}</table>` : ''}`, code: starter, codeSolution: code.trim(),
    parts: [{ prompt: `Write the C# code for this subroutine.${pre(starter)}`, marks: marks.length, answer: { kind: 'self', code: true } }], hints, solution: [...explain, pre(code)], markScheme: marks.map(text => ({ part: 0, code: '1 mark', text })), mistake })
});
export default [
K('todenary', '4.5.4.1', 1, 'C#: binary to denary', 'A subroutine takes a string of 0s and 1s representing an unsigned binary integer, and returns its denary value. Do not use <code>Convert.ToInt32</code> or any other built-in base conversion.', [['ToDenary("1011")', '11'], ['ToDenary("00000000")', '0']], 'static int ToDenary(string bits)\n{\n    \n}', `
static int ToDenary(string bits)
{
    int total = 0;
    foreach (char bit in bits)
    {
        total = total * 2;
        if (bit == '1')
        {
            total = total + 1;
        }
    }
    return total;
}`, ['ToDenary("1011") == 11', 'ToDenary("00000000") == 0', 'ToDenary("11111111") == 255', 'ToDenary("1") == 1', 'ToDenary("100000000000") == 2048'], ['Sets a total to 0 before the loop', 'Loops through every character', 'Tests whether the character is 1', 'Doubles the total, or uses correct place values', 'Returns the total after the loop'], ['Start with a total of 0 and look at the bits from left to right.', 'Each new bit doubles what you already have.', 'If the bit is 1, add 1 after doubling.'], ['Going left to right, each step doubles the running total and adds the new bit. For 1011 the total goes 1, 2, 5, 11.'], 'Comparing the character with the number 1 instead of the character \'1\'.'),
K('tobinary', '4.5.4.1', 2, 'C#: denary to binary', 'A subroutine takes a non-negative integer and a width, and returns the unsigned binary form as a string padded with leading zeros to that width. If the number does not fit, it returns the string <code>"ERROR"</code>. Do not use built-in base conversion.', [['ToBinary(11, 8)', '"00001011"'], ['ToBinary(16, 4)', '"ERROR"']], 'static string ToBinary(int number, int width)\n{\n    \n}', `
static string ToBinary(int number, int width)
{
    string result = "";
    for (int i = 0; i < width; i++)
    {
        result = (number % 2) + result;
        number = number / 2;
    }
    if (number > 0)
    {
        return "ERROR";
    }
    return result;
}`, ['ToBinary(11, 8) == "00001011"', 'ToBinary(16, 4) == "ERROR"', 'ToBinary(15, 4) == "1111"', 'ToBinary(0, 3) == "000"', 'ToBinary(255, 8) == "11111111"', 'ToBinary(256, 8) == "ERROR"'], ['Uses a loop that produces one bit each time', 'Uses the remainder after dividing by 2', 'Uses integer division by 2 to move on', 'Joins each new bit to the front of the string', 'Produces exactly the required width, with leading zeros', 'Returns "ERROR" when the number does not fit'], ['The remainder after dividing by 2 is the rightmost bit.', 'Integer division by 2 removes that bit.', 'After width steps, anything left over means that the number was too big.'], ['Repeated division gives the bits from right to left, so each one is joined to the front. Looping exactly width times adds the leading zeros automatically.'], 'Joining bits to the end of the string, which gives the answer backwards.'),
K('twos', '4.5.4.3', 2, "C#: two's complement to denary", "A subroutine takes a string of bits in two's complement and returns the denary value. It must work for any length from 2 to 31 bits. Do not use built-in base conversion.", [['FromTwos("11111011")', '-5'], ['FromTwos("0101")', '5']], 'static int FromTwos(string bits)\n{\n    \n}', `
static int FromTwos(string bits)
{
    int placeValue = 1;
    int total = 0;
    for (int i = bits.Length - 1; i > 0; i--)
    {
        if (bits[i] == '1')
        {
            total = total + placeValue;
        }
        placeValue = placeValue * 2;
    }
    if (bits[0] == '1')
    {
        total = total - placeValue;
    }
    return total;
}`, ['FromTwos("11111011") == -5', 'FromTwos("0101") == 5', 'FromTwos("10000000") == -128', 'FromTwos("01111111") == 127', 'FromTwos("11") == -1', 'FromTwos("0000") == 0'], ['Loops through the bits with correct place values', 'Adds place values where the bit is 1', 'Treats the leftmost bit separately', 'Subtracts the leftmost place value when that bit is 1', 'Returns the correct total for positive and negative inputs'], ['Only one bit has a negative place value. Which one?', 'Work from right to left, doubling the place value.', 'Deal with position 0 after the loop.'], ['Every bit except the first adds its normal place value. When the loop ends, placeValue holds the size of the leftmost place, which is subtracted if that bit is 1.'], 'Using a fixed value such as 128 for the sign bit, which only works for 8 bits.'),
K('fraction', '4.5.4.5', 2, 'C#: fraction to binary', 'A subroutine takes a value from 0 up to, but not including, 1. It returns the first <code>places</code> bits after the binary point as a string.', [['FractionBits(0.625, 4)', '"1010"'], ['FractionBits(0.1, 8)', '"00011001"']], 'static string FractionBits(double value, int places)\n{\n    \n}', `
static string FractionBits(double value, int places)
{
    string bits = "";
    for (int i = 0; i < places; i++)
    {
        value = value * 2;
        if (value >= 1)
        {
            bits = bits + "1";
            value = value - 1;
        }
        else
        {
            bits = bits + "0";
        }
    }
    return bits;
}`, ['FractionBits(0.625, 4) == "1010"', 'FractionBits(0.1, 8) == "00011001"', 'FractionBits(0, 3) == "000"', 'FractionBits(0.5, 1) == "1"', 'FractionBits(0.984375, 6) == "111111"'], ['Repeats the correct number of times', 'Doubles the value each time', 'Adds "1" when the value is at least 1, and "0" otherwise', 'Subtracts 1 after adding a "1"', 'Joins bits to the end and returns the string'], ['Doubling moves the binary point one place to the right.', 'The whole number part after doubling is the next bit.', 'Remove that whole number part before carrying on.'], ['Doubling pushes the next bit in front of the point. If the value reaches 1 the bit is 1, and that 1 is then removed.'], 'Using > 1 instead of >= 1, which fails for 0.5.'),
K('relerror', '4.5.4.6', 1, 'C#: relative error', 'A subroutine returns the relative error, as a percentage, when <code>actual</code> has been stored as <code>stored</code>. If <code>actual</code> is 0 it must throw an <code>ArgumentException</code>.', [['RelativeError(20, 19)', '5'], ['RelativeError(-8, -10)', '25']], 'static double RelativeError(double actual, double stored)\n{\n    \n}', `
static double RelativeError(double actual, double stored)
{
    if (actual == 0)
    {
        throw new ArgumentException("The actual value must not be zero.");
    }
    double absoluteError = Math.Abs(actual - stored);
    return absoluteError / Math.Abs(actual) * 100;
}`, ['Math.Abs(RelativeError(20, 19) - 5) < 1e-9', 'Math.Abs(RelativeError(-8, -10) - 25) < 1e-9', 'RelativeError(3, 3) == 0', 'Throws(() => RelativeError(0, 1))'], ['Tests for an actual value of 0 before dividing, and throws an exception', 'Finds the size of the difference', 'Divides by the size of the actual value', 'Multiplies by 100 and returns the result'], ['Check the special case first.', 'Absolute error is the size of the difference.', 'Divide by the actual value, not by the stored one.'], ['The test for zero comes first so that the division is always safe. Math.Abs is used on both so that negative values give a positive percentage.'], 'Forgetting Math.Abs around the actual value, which gives a negative error for negative numbers.'),
K('add', '4.5.4.2', 3, 'C#: adding binary strings', 'A subroutine adds two unsigned binary strings of equal length, working bit by bit. It returns a string of the same length. The parameter <code>overflow</code> is set to true if the sum needed an extra bit. Do not convert to denary.', [['AddBinary("0110", "0011", out o)', '"1001", with o = false'], ['AddBinary("1100", "0101", out o)', '"0001", with o = true']], 'static string AddBinary(string a, string b, out bool overflow)\n{\n    \n}', `
static string AddBinary(string a, string b, out bool overflow)
{
    string result = "";
    int carry = 0;
    for (int i = a.Length - 1; i >= 0; i--)
    {
        int sum = carry;
        if (a[i] == '1') { sum = sum + 1; }
        if (b[i] == '1') { sum = sum + 1; }
        result = (sum % 2) + result;
        carry = sum / 2;
    }
    overflow = carry == 1;
    return result;
}`, ['AddBinary("0110", "0011", out o) == "1001" && !o', 'AddBinary("1100", "0101", out o) == "0001" && o', 'AddBinary("11111111", "00000001", out o) == "00000000" && o', 'AddBinary("0", "0", out o) == "0" && !o', 'AddBinary("1111", "1111", out o) == "1110" && o'], ['Sets the carry to 0 before the loop', 'Loops from the rightmost bit to the leftmost', 'Adds both bits and the carry', 'Finds the result bit correctly for sums of 0, 1, 2 and 3', 'Finds the new carry correctly', 'Joins each bit to the front of the result', 'Sets overflow from the final carry', 'Returns a string of the correct length'], ['Do it as you would on paper, starting from the right.', 'Each column adds up to 0, 1, 2 or 3.', 'The result bit is the remainder after dividing by 2. The carry is the whole number part.'], ['Each column total is at most 3. The remainder on dividing by 2 gives the bit to write, and integer division gives the carry. A carry left at the end means overflow.'], 'Handling 1 + 1 but forgetting the case 1 + 1 + carry.'),
K('negate', '4.5.4.3', 3, 'C#: negating a bit pattern', "A subroutine takes a two's complement bit pattern as a string and returns the pattern for the negative of that number, with the same length. It must work directly on the string, without converting to a number. You may ignore the most negative value.", [['Negate("00000110")', '"11111010"'], ['Negate("1111")', '"0001"']], 'static string Negate(string bits)\n{\n    \n}', `
static string Negate(string bits)
{
    string result = "";
    bool foundOne = false;
    for (int i = bits.Length - 1; i >= 0; i--)
    {
        if (foundOne)
        {
            result = (bits[i] == '1' ? "0" : "1") + result;
        }
        else
        {
            result = bits[i] + result;
            foundOne = bits[i] == '1';
        }
    }
    return result;
}`, ['Negate("00000110") == "11111010"', 'Negate("1111") == "0001"', 'Negate("0000") == "0000"', 'Negate("01") == "11"', 'Negate(Negate("0110100")) == "0110100"'], ['Loops through all the bits', 'Flips bits correctly', 'Adds 1, or copies the bits up to and including the first 1 from the right', 'Handles carries correctly, for example for 00000110', 'Builds the result in the correct order', 'Returns a string of the same length, and works for zero'], ['One method: flip every bit, then add 1 with a carry.', 'A quicker method works from the right.', 'Copy bits up to and including the first 1, then flip the rest.'], ['Adding 1 after flipping only changes the bits up to the rightmost 1. So the bits are copied up to and including that 1, and everything to its left is flipped.'], 'Flipping the bits and stopping there, without adding 1.'),
K('float', '4.5.4.4', 3, 'C#: decoding floating point', "A subroutine takes the mantissa and exponent of a floating point number as strings, both in two's complement. The binary point is after the first bit of the mantissa. It returns the value. You may use this subroutine, which has already been written:<pre class=\"code\">static int FromTwos(string bits)</pre>", [['DecodeFloat("01010000", "0011")', '5'], ['DecodeFloat("10100000", "1111")', '-0.375']], 'static double DecodeFloat(string mantissa, string exponent)\n{\n    \n}', `
static double DecodeFloat(string mantissa, string exponent)
{
    double value = FromTwos(mantissa);
    for (int i = 1; i < mantissa.Length; i++)
    {
        value = value / 2;
    }
    int power = FromTwos(exponent);
    return value * Math.Pow(2, power);
}`, ['DecodeFloat("01010000", "0011") == 5', 'DecodeFloat("10100000", "1111") == -0.375', 'DecodeFloat("01000000", "0000") == 0.5', 'DecodeFloat("10000000", "0111") == -128', 'DecodeFloat("0110", "10") == 0.1875'], ['Calls FromTwos for the mantissa', 'Calls FromTwos for the exponent', 'Stores the mantissa as a real number', 'Scales the mantissa by the correct power of 2 for its length', 'Raises 2 to the power of the exponent', 'Multiplies the two parts', 'Returns the correct result for negative mantissas and exponents'], ['FromTwos treats the mantissa as a whole number. How far must the point move?', 'A mantissa of n bits has n − 1 bits after the point.', 'Use a double before dividing, or the fraction will be lost.'], ['FromTwos gives the mantissa as an integer. Halving it once for each bit after the point puts the point back in place. Math.Pow handles negative exponents.'], 'Using integer division, which removes the fractional part.'),
K('bitsneeded', '4.5.4.3', 3, 'C#: how many bits?', "A subroutine returns the smallest number of bits that lets two's complement hold every integer from <code>low</code> to <code>high</code>, where <code>low</code> is negative or zero and <code>high</code> is positive or zero. Both are between −1 000 000 and 1 000 000. The smallest answer allowed is 1.", [['BitsNeeded(-128, 127)', '8'], ['BitsNeeded(-10, 200)', '9']], 'static int BitsNeeded(int low, int high)\n{\n    \n}', `
static int BitsNeeded(int low, int high)
{
    int bits = 1;
    int limit = 1;
    while (low < -limit || high > limit - 1)
    {
        limit = limit * 2;
        bits = bits + 1;
    }
    return bits;
}`, ['BitsNeeded(-128, 127) == 8', 'BitsNeeded(-10, 200) == 9', 'BitsNeeded(-129, 0) == 9', 'BitsNeeded(0, 128) == 9', 'BitsNeeded(0, 0) == 1', 'BitsNeeded(-1000000, 1000000) == 21'], ['Starts with the smallest number of bits', 'Uses a loop that continues until both values fit', 'Tests the negative limit correctly', 'Tests the positive limit correctly, as one less in size', 'Doubles the limit and adds 1 to the number of bits each time', 'Returns the correct count'], ["With n bits, two's complement covers −2ⁿ⁻¹ to 2ⁿ⁻¹ − 1.", 'Keep increasing n until both ends fit.', 'Think carefully about < or <= at each end.'], ['limit always holds 2ⁿ⁻¹. The loop continues while either end is out of range. The two ends are tested differently because the range is not symmetrical.'], 'Testing high > limit instead of high > limit − 1, which gives 8 bits for a maximum of 128.'),
K('normalise', '4.5.4.8', 4, 'C#: normalising', "A subroutine normalises a floating point number. The mantissa is a two's complement bit string of at least 2 bits, and the exponent is an integer. It returns the new mantissa and exponent as a tuple. If every bit of the mantissa is 0, both must be returned unchanged.", [['Normalise("00010110", 5)', '("01011000", 3)'], ['Normalise("11101000", 2)', '("10100000", 0)']], 'static (string, int) Normalise(string mantissa, int exponent)\n{\n    \n}', `
static (string, int) Normalise(string mantissa, int exponent)
{
    if (!mantissa.Contains('1'))
    {
        return (mantissa, exponent);
    }
    while (mantissa[0] == mantissa[1])
    {
        mantissa = mantissa.Substring(1) + "0";
        exponent = exponent - 1;
    }
    return (mantissa, exponent);
}`, ['Normalise("00010110", 5) == ("01011000", 3)', 'Normalise("11101000", 2) == ("10100000", 0)', 'Normalise("0100", 1) == ("0100", 1)', 'Normalise("0000", 3) == ("0000", 3)', 'Normalise("1111", 0) == ("1000", -3)', 'Normalise("0001", 0) == ("0100", -2)'], ['Deals with a mantissa of all 0s without looping for ever', 'Uses a loop', 'Continues while the first two bits are the same', 'Removes the first bit', 'Adds a 0 to the end, keeping the length the same', 'Reduces the exponent by 1 for each shift', 'Works for positive and negative mantissas', 'Leaves a number that is already normalised unchanged', 'Returns both values as a tuple'], ['How can you tell from two bits whether a mantissa is normalised?', 'Shifting left removes the first bit and adds a 0 at the end.', 'What would your loop do if every bit were 0?'], ['The mantissa is normalised once its first two bits differ. Each left shift doubles it, so the exponent goes down by 1. Zero can never be normalised, so it is tested first to avoid an endless loop.'], 'Forgetting the case of all 0s, which makes the loop run for ever.')
];
