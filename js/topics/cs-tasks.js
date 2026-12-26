// More C# programming tasks. Every solution is compiled and run by tests/csharp.mjs.
import { K } from './csharp.js';
export default [
K('vowels', '4.1.1.7', 1, 'C#: counting vowels', 'A subroutine takes a string and returns the number of vowels (a, e, i, o and u) in it. Capital letters also count.', [['CountVowels("Education")', '5'], ['CountVowels("rhythm")', '0']], 'static int CountVowels(string text)\n{\n    \n}', `
static int CountVowels(string text)
{
    int count = 0;
    foreach (char c in text.ToLower())
    {
        if ("aeiou".Contains(c))
        {
            count = count + 1;
        }
    }
    return count;
}`, ['CountVowels("Education") == 5', 'CountVowels("rhythm") == 0', 'CountVowels("") == 0', 'CountVowels("AEIOU") == 5', 'CountVowels("a b e") == 2'], ['Sets a counter to 0', 'Loops through every character', 'Tests correctly for all five vowels', 'Deals with capital letters', 'Returns the counter after the loop'], ['You need a counter and a loop.', 'Change the text to lower case first.', 'Is the character in the string "aeiou"?'], ['Changing the text to lower case means that only five letters need to be tested.'], 'Forgetting capital letters.'),
K('palindrome', '4.1.1.7', 2, 'C#: palindromes', 'A subroutine takes a string and returns true if it reads the same forwards and backwards. Spaces and capital letters are ignored.', [['IsPalindrome("Never odd or even")', 'true'], ['IsPalindrome("hello")', 'false']], 'static bool IsPalindrome(string text)\n{\n    \n}', `
static bool IsPalindrome(string text)
{
    string s = text.Replace(" ", "").ToLower();
    int left = 0;
    int right = s.Length - 1;
    while (left < right)
    {
        if (s[left] != s[right])
        {
            return false;
        }
        left = left + 1;
        right = right - 1;
    }
    return true;
}`, ['IsPalindrome("Never odd or even")', '!IsPalindrome("hello")', 'IsPalindrome("a")', 'IsPalindrome("")', '!IsPalindrome("ab")', 'IsPalindrome("Abba")'], ['Removes the spaces', 'Ignores capital letters', 'Compares characters from both ends', 'Returns false when a pair is different', 'Returns true only after all the pairs have been checked'], ['Tidy the string first.', 'Compare the first character with the last one.', 'Stop when the two positions meet.'], ['Two positions move towards the middle. One pair that is different is enough to return false.'], 'Returning true as soon as the first pair matches.'),
K('dice', '4.1.1.8', 2, 'C#: rolling dice', 'A subroutine takes a Random object and a number of rolls. It rolls two fair six-sided dice that many times, and returns how many times the two dice show the same number.', [['CountDoubles(new Random(), 0)', '0'], ['CountDoubles(new Random(), 600)', 'about 100']], 'static int CountDoubles(Random rnd, int rolls)\n{\n    \n}', `
static int CountDoubles(Random rnd, int rolls)
{
    int doubles = 0;
    for (int i = 1; i <= rolls; i++)
    {
        int first = rnd.Next(1, 7);
        int second = rnd.Next(1, 7);
        if (first == second)
        {
            doubles = doubles + 1;
        }
    }
    return doubles;
}`, ['CountDoubles(new Random(1), 0) == 0', 'CountDoubles(new Random(2), 60000) > 9500', 'CountDoubles(new Random(3), 60000) < 10500', 'CountDoubles(new Random(4), 1) <= 1'], ['Loops the correct number of times', 'Uses Next(1, 7) to get numbers from 1 to 6', 'Rolls the two dice separately', 'Compares the two dice', 'Returns the count'], ['Which numbers does Next(1, 7) give?', 'Each die needs its own call.', 'Count only when the two are equal.'], ['The upper limit of Next is not included, so 7 is needed to allow a 6.'], 'Using Next(1, 6), which never gives a 6.'),
K('safeparse', '4.1.1.9', 2, 'C#: dealing with bad input', 'A subroutine takes a string and a default value. It returns the integer in the string, or the default value if the string is not an integer. Use a try and catch structure, not TryParse.', [['ParseOr("42", 0)', '42'], ['ParseOr("forty", 7)', '7']], 'static int ParseOr(string text, int fallback)\n{\n    \n}', `
static int ParseOr(string text, int fallback)
{
    try
    {
        return int.Parse(text);
    }
    catch (FormatException)
    {
        return fallback;
    }
    catch (OverflowException)
    {
        return fallback;
    }
}`, ['ParseOr("42", 0) == 42', 'ParseOr("forty", 7) == 7', 'ParseOr("-3", 0) == -3', 'ParseOr("", 5) == 5', 'ParseOr("99999999999", 1) == 1'], ['Puts int.Parse in a try block', 'Returns the integer if there is no exception', 'Catches a FormatException', 'Deals with numbers that are too large', 'Returns the default value after an exception'], ['Which line can fail?', 'What should happen in the catch block?', 'What if the number has 20 digits?'], ['If Parse fails, control goes to the matching catch block, which returns the default value.'], 'Putting the return of the default value inside the try block.'),
K('factorial', '4.1.1.16', 1, 'C#: a recursive factorial', 'The factorial of n is n × (n – 1) × … × 1, and the factorial of 0 is 1. Write a recursive function that returns the factorial of a non-negative integer.', [['Factorial(5)', '120'], ['Factorial(0)', '1']], 'static long Factorial(int n)\n{\n    \n}', `
static long Factorial(int n)
{
    if (n == 0)
    {
        return 1;
    }
    return n * Factorial(n - 1);
}`, ['Factorial(5) == 120', 'Factorial(0) == 1', 'Factorial(1) == 1', 'Factorial(15) == 1307674368000'], ['Has a base case for 0', 'The base case returns 1', 'Calls itself with n - 1', 'Multiplies the result by n'], ['What is the simplest value of n?', 'How can 5! be written using 4!?', 'Check that each call gets closer to the base case.'], ['5! is 5 × 4!, so the function calls itself with a smaller number until it reaches 0.'], 'Leaving out the base case, which causes a stack overflow.'),
K('hanoi', '4.1.1.16', 3, 'C#: counting moves in the Tower of Hanoi', 'In the Tower of Hanoi puzzle, a tower of n discs moves from one peg to another. To move n discs, you move n – 1 discs to the spare peg, move the largest disc, and then move the n – 1 discs on top of it. Write a recursive function that adds each move to a list, as a string such as "A->C".', [['string.Join(" ", Hanoi(2, \'A\', \'C\', \'B\'))', '"A->B A->C B->C"']], 'static List<string> Hanoi(int n, char from, char to, char spare)\n{\n    \n}', `
static List<string> Hanoi(int n, char from, char to, char spare)
{
    List<string> moves = new List<string>();
    if (n > 0)
    {
        moves.AddRange(Hanoi(n - 1, from, spare, to));
        moves.Add(from + "->" + to);
        moves.AddRange(Hanoi(n - 1, spare, to, from));
    }
    return moves;
}`, ['string.Join(" ", Hanoi(2, \'A\', \'C\', \'B\')) == "A->B A->C B->C"', 'Hanoi(0, \'A\', \'C\', \'B\').Count == 0', 'Hanoi(5, \'A\', \'C\', \'B\').Count == 31', 'Hanoi(1, \'A\', \'C\', \'B\')[0] == "A->C"'], ['Has a base case that adds no moves', 'Moves n – 1 discs to the spare peg first', 'Adds the move of the largest disc', 'Moves n – 1 discs from the spare peg to the target', 'Joins the lists in the correct order and returns the result'], ['Follow the three steps in the question.', 'In each recursive call, the pegs change their jobs.', 'What should happen when there are no discs?'], ['Each call uses two smaller calls with one move between them, so n discs need 2ⁿ – 1 moves.'], 'Passing the pegs in the same order in both recursive calls.'),
K('account', '4.1.2.3', 2, 'C#: a bank account class', 'Write a class called Account. It has a private balance that starts at 0, a method Deposit(int amount), a method Withdraw(int amount) that returns false and does nothing if there is not enough money, and a method GetBalance().', [['after Deposit(50) and Withdraw(80), GetBalance()', '50'], ['Withdraw(20) when the balance is 50', 'true']], 'class Account\n{\n    \n}', `
class Account
{
    private int balance = 0;

    public void Deposit(int amount)
    {
        balance = balance + amount;
    }

    public bool Withdraw(int amount)
    {
        if (amount > balance)
        {
            return false;
        }
        balance = balance - amount;
        return true;
    }

    public int GetBalance()
    {
        return balance;
    }
}
static string TryAccount()
{
    Account a = new Account();
    a.Deposit(50);
    bool first = a.Withdraw(80);
    bool second = a.Withdraw(20);
    bool third = a.Withdraw(30);
    return first + " " + second + " " + third + " " + a.GetBalance();
}`, ['TryAccount() == "False True True 0"'], ['Declares a private attribute for the balance', 'Deposit adds to the balance', 'Withdraw tests whether there is enough money', 'Withdraw returns the correct Boolean value, and changes the balance only when it should', 'GetBalance returns the balance'], ['Which part must other code not change directly?', 'What must be tested before taking money out?', 'What should happen when the amount equals the balance?'], ['The balance is private, so it can be changed only by the methods, which protect it from bad values.', 'The last subroutine in this solution only tests the class.'], 'Making the balance public.'),
K('queue', '4.2.2.1', 3, 'C#: a circular queue', 'Write a class called CircularQueue that stores integers in an array whose size is given to the constructor. Enqueue returns false if the queue is full. Dequeue returns the front item, and you may assume that the queue is not empty. IsEmpty and IsFull return Boolean values.', [['with size 2: Enqueue(5), Enqueue(6), Enqueue(7)', 'true, true, false'], ['then Dequeue()', '5']], 'class CircularQueue\n{\n    \n}', `
class CircularQueue
{
    private int[] items;
    private int front = 0;
    private int count = 0;

    public CircularQueue(int size)
    {
        items = new int[size];
    }

    public bool IsEmpty()
    {
        return count == 0;
    }

    public bool IsFull()
    {
        return count == items.Length;
    }

    public bool Enqueue(int item)
    {
        if (IsFull())
        {
            return false;
        }
        int rear = (front + count) % items.Length;
        items[rear] = item;
        count = count + 1;
        return true;
    }

    public int Dequeue()
    {
        int item = items[front];
        front = (front + 1) % items.Length;
        count = count - 1;
        return item;
    }
}
static string TryQueue()
{
    CircularQueue q = new CircularQueue(3);
    string s = "" + q.IsEmpty();
    q.Enqueue(1);
    q.Enqueue(2);
    q.Enqueue(3);
    s = s + q.IsFull() + q.Enqueue(9) + q.Dequeue() + q.Dequeue() + q.Enqueue(4) + q.Enqueue(5) + q.Dequeue() + q.Dequeue() + q.Dequeue() + q.IsEmpty();
    return s;
}`, ['TryQueue() == "TrueTrueFalse12TrueTrue345True"'], ['Creates an array of the correct size in the constructor', 'Keeps track of the front and of the rear or the number of items', 'Tests for a full queue before adding', 'Uses MOD so that positions go back to 0', 'Dequeue returns the front item and moves the front', 'IsEmpty and IsFull are both correct'], ['Which values must the object remember?', 'If you store the front and the count, where is the next free location?', 'Use % with the length of the array.'], ['The next free location is front + count, and % makes it go back to the start of the array.', 'The last subroutine in this solution only tests the class.'], 'Using front == rear for both empty and full.'),
K('hash', '4.2.6.1', 3, 'C#: adding to a hash table', 'A hash table of positive integers is an array, where 0 means that a location is empty. The hash function is key % length. If a location is already used, try the next one, going back to 0 after the end. Write a subroutine that adds a key and returns the location that was used. Assume that there is at least one empty location.', [['AddKey(new int[] { 0, 0, 0, 0, 0 }, 12)', '2'], ['AddKey(new int[] { 0, 0, 7, 0, 0 }, 12)', '3']], 'static int AddKey(int[] table, int key)\n{\n    \n}', `
static int AddKey(int[] table, int key)
{
    int position = key % table.Length;
    while (table[position] != 0)
    {
        position = (position + 1) % table.Length;
    }
    table[position] = key;
    return position;
}`, ['AddKey(new int[] { 0, 0, 0, 0, 0 }, 12) == 2', 'AddKey(new int[] { 0, 0, 7, 0, 0 }, 12) == 3', 'AddKey(new int[] { 0, 6, 7, 3, 9 }, 14) == 0', 'AddKey(new int[] { 5 , 0 }, 4) == 1'], ['Works out the hash value with %', 'Repeats while the location is used', 'Moves to the next location', 'Goes back to 0 after the last location', 'Stores the key and returns the location'], ['Which location should be tried first?', 'What condition means that a location is used?', 'Use % again when you add 1.'], ['The loop moves on until it finds a 0. The second % makes the position go back to the start.'], 'Going past the end of the array.'),
K('wordcount', '4.2.7.1', 2, 'C#: counting words with a dictionary', 'A subroutine takes a string of words with single spaces between them. It returns a dictionary that gives the number of times each word appears, ignoring capital letters.', [['WordCount("The cat saw the dog")["the"]', '2']], 'static Dictionary<string, int> WordCount(string text)\n{\n    \n}', `
static Dictionary<string, int> WordCount(string text)
{
    Dictionary<string, int> counts = new Dictionary<string, int>();
    foreach (string word in text.ToLower().Split(' '))
    {
        if (counts.ContainsKey(word))
        {
            counts[word] = counts[word] + 1;
        }
        else
        {
            counts.Add(word, 1);
        }
    }
    return counts;
}`, ['WordCount("The cat saw the dog")["the"] == 2', 'WordCount("The cat saw the dog").Count == 4', 'WordCount("go Go GO")["go"] == 3', 'WordCount("one").Count == 1'], ['Creates an empty dictionary with the correct types', 'Splits the text into words', 'Ignores capital letters', 'Adds a new key with the value 1', 'Adds 1 to the value of a key that already exists'], ['The word is the key. What is the value?', 'What must you test before you add a key?', 'Use ContainsKey.'], ['A new word gets the value 1. A word that is already a key has its value increased.'], 'Adding a key that already exists, which causes an exception.'),
K('dot', '4.2.8.1', 1, 'C#: dot product', 'A subroutine takes two arrays of the same length and returns the dot product of the vectors that they represent.', [['Dot(new double[] { 1, 2, 3 }, new double[] { 4, 5, 6 })', '32']], 'static double Dot(double[] u, double[] v)\n{\n    \n}', `
static double Dot(double[] u, double[] v)
{
    double total = 0;
    for (int i = 0; i < u.Length; i++)
    {
        total = total + u[i] * v[i];
    }
    return total;
}`, ['Dot(new double[] { 1, 2, 3 }, new double[] { 4, 5, 6 }) == 32', 'Dot(new double[] { 1, 0 }, new double[] { 0, 1 }) == 0', 'Dot(new double[] { -2 }, new double[] { 3 }) == -6'], ['Sets a total to 0', 'Loops through every index', 'Multiplies items with the same index', 'Adds each product to the total and returns it'], ['What do you do with the first two items?', 'Both arrays use the same index.', 'Keep a running total.'], ['Items in matching positions are multiplied, and the products are added.'], 'Returning an array instead of one number.'),
K('bfs', '4.3.1.1', 3, 'C#: breadth-first search', 'A graph is stored as an adjacency list: graph[v] is an array of the vertices joined to v. Write a subroutine that returns the vertices in the order they are discovered by a breadth-first search from a start vertex. Go through each adjacency list in order.', [['BreadthFirst(new int[][] { new[] {1, 2}, new[] {0, 3}, new[] {0}, new[] {1} }, 0)', '0, 1, 2, 3']], 'static List<int> BreadthFirst(int[][] graph, int start)\n{\n    \n}', `
static List<int> BreadthFirst(int[][] graph, int start)
{
    List<int> found = new List<int>();
    Queue<int> queue = new Queue<int>();
    found.Add(start);
    queue.Enqueue(start);
    while (queue.Count > 0)
    {
        int current = queue.Dequeue();
        foreach (int next in graph[current])
        {
            if (!found.Contains(next))
            {
                found.Add(next);
                queue.Enqueue(next);
            }
        }
    }
    return found;
}`, ['string.Join(",", BreadthFirst(new int[][] { new[] {1, 2}, new[] {0, 3}, new[] {0}, new[] {1} }, 0)) == "0,1,2,3"', 'string.Join(",", BreadthFirst(new int[][] { new[] {1, 2}, new[] {0, 3}, new[] {0}, new[] {1} }, 3)) == "3,1,0,2"', 'BreadthFirst(new int[][] { new int[0], new int[0] }, 1).Count == 1'], ['Creates a queue and adds the start vertex', 'Repeats while the queue is not empty', 'Removes the front vertex', 'Goes through the neighbours of this vertex', 'Ignores vertices that have already been found', 'Marks new vertices as found and adds them to the queue'], ['Which data structure does this search use?', 'How do you avoid going round in circles?', 'Mark a vertex when you add it to the queue.'], ['The queue makes the search deal with near vertices before far ones.'], 'Marking a vertex only when it leaves the queue, so that it can be added twice.'),
K('inorder', '4.3.2.1', 2, 'C#: in-order traversal', 'A binary tree is stored in arrays: data[i] is the value at node i, and left[i] and right[i] are the positions of its children, or –1. Write a recursive function that returns the in-order traversal from a given node as a list.', [['with data { 5, 2, 9 }, left { 1, -1, -1 }, right { 2, -1, -1 }, from node 0', '2, 5, 9']], 'static List<int> InOrder(int[] data, int[] left, int[] right, int node)\n{\n    \n}', `
static List<int> InOrder(int[] data, int[] left, int[] right, int node)
{
    List<int> result = new List<int>();
    if (node != -1)
    {
        result.AddRange(InOrder(data, left, right, left[node]));
        result.Add(data[node]);
        result.AddRange(InOrder(data, left, right, right[node]));
    }
    return result;
}`, ['string.Join(",", InOrder(new[] { 5, 2, 9 }, new[] { 1, -1, -1 }, new[] { 2, -1, -1 }, 0)) == "2,5,9"', 'InOrder(new int[0], new int[0], new int[0], -1).Count == 0', 'string.Join(",", InOrder(new[] { 5, 2, 9, 3 }, new[] { 1, -1, -1, -1 }, new[] { 2, 3, -1, -1 }, 0)) == "2,3,5,9"'], ['Has a base case for –1', 'Goes through the left subtree first', 'Adds the value of the node after the left subtree', 'Goes through the right subtree last', 'Joins the results in the correct order'], ['In-order means left, node, right.', 'What should happen at –1?', 'Each recursive call returns a list.'], ['For a binary search tree, this gives the values in increasing order.'], 'Adding the node before the left subtree, which is a pre-order traversal.'),
K('rpn', '4.3.3.1', 3, 'C#: evaluating Reverse Polish notation', 'A subroutine takes a Reverse Polish expression with spaces between its items, and returns its value. The numbers are integers, and the operators are +, - and *.', [['EvaluateRpn("5 1 2 + 4 * + 3 -")', '14']], 'static int EvaluateRpn(string expression)\n{\n    \n}', `
static int EvaluateRpn(string expression)
{
    Stack<int> stack = new Stack<int>();
    foreach (string item in expression.Split(' '))
    {
        if (item == "+" || item == "-" || item == "*")
        {
            int second = stack.Pop();
            int first = stack.Pop();
            if (item == "+")
            {
                stack.Push(first + second);
            }
            else if (item == "-")
            {
                stack.Push(first - second);
            }
            else
            {
                stack.Push(first * second);
            }
        }
        else
        {
            stack.Push(int.Parse(item));
        }
    }
    return stack.Pop();
}`, ['EvaluateRpn("5 1 2 + 4 * + 3 -") == 14', 'EvaluateRpn("7") == 7', 'EvaluateRpn("9 4 -") == 5', 'EvaluateRpn("2 -3 *") == -6'], ['Splits the expression into items', 'Pushes each number onto a stack', 'Pops two values for each operator', 'Uses the two values in the correct order for subtraction', 'Pushes the result', 'Returns the last value on the stack'], ['Which data structure is needed?', 'The first value popped is the second operand.', 'Test for the operators before you use Parse.'], ['Each operator replaces the top two values by one result, so one value is left at the end.'], 'Subtracting the wrong way round.'),
K('linear', '4.3.4.1', 1, 'C#: linear search', 'A subroutine takes an array and a target, and returns the index of the first item equal to the target, or –1 if there is none.', [['LinearSearch(new[] { 4, 8, 15, 8 }, 8)', '1'], ['LinearSearch(new[] { 4, 8 }, 5)', '-1']], 'static int LinearSearch(int[] items, int target)\n{\n    \n}', `
static int LinearSearch(int[] items, int target)
{
    for (int i = 0; i < items.Length; i++)
    {
        if (items[i] == target)
        {
            return i;
        }
    }
    return -1;
}`, ['LinearSearch(new[] { 4, 8, 15, 8 }, 8) == 1', 'LinearSearch(new[] { 4, 8 }, 5) == -1', 'LinearSearch(new int[0], 1) == -1', 'LinearSearch(new[] { 3 }, 3) == 0'], ['Loops from the first index to the last', 'Compares each item with the target', 'Returns the index as soon as it is found', 'Returns –1 only after the loop'], ['Start at index 0.', 'When can you stop?', 'Where must the return of –1 go?'], ['Returning inside the loop stops the search at the first match.'], 'Putting return -1 in an else inside the loop, which stops after one item.'),
K('binary', '4.3.4.2', 2, 'C#: binary search', 'A subroutine takes an array in increasing order and a target. It returns the index of the target, or –1 if it is not there. Use a binary search.', [['BinarySearch(new[] { 2, 5, 8, 12, 16 }, 12)', '3'], ['BinarySearch(new[] { 2, 5, 8 }, 6)', '-1']], 'static int BinarySearch(int[] items, int target)\n{\n    \n}', `
static int BinarySearch(int[] items, int target)
{
    int low = 0;
    int high = items.Length - 1;
    while (low <= high)
    {
        int middle = (low + high) / 2;
        if (items[middle] == target)
        {
            return middle;
        }
        if (items[middle] < target)
        {
            low = middle + 1;
        }
        else
        {
            high = middle - 1;
        }
    }
    return -1;
}`, ['BinarySearch(new[] { 2, 5, 8, 12, 16 }, 12) == 3', 'BinarySearch(new[] { 2, 5, 8 }, 6) == -1', 'BinarySearch(new[] { 2, 5, 8 }, 2) == 0', 'BinarySearch(new[] { 2, 5, 8 }, 8) == 2', 'BinarySearch(new int[0], 8) == -1'], ['Sets low and high to the first and last indexes', 'Repeats while low is not greater than high', 'Works out the middle index', 'Returns the index if the target is found', 'Moves low or high past the middle correctly', 'Returns –1 after the loop'], ['Keep track of the first and last indexes that are still possible.', 'If the middle item is too small, where can the target be?', 'The loop must still run when low equals high.'], ['Each comparison removes half of the items that are left, so the time complexity is O(log n).'], 'Using low < high, which misses the last item.'),
K('bubble', '4.3.5.1', 2, 'C#: bubble sort', 'A subroutine takes an array of integers and sorts it into increasing order with a bubble sort. It stops early if a pass makes no swaps, and returns the number of passes made.', [['BubbleSort(new[] { 1, 2, 3 })', '1'], ['BubbleSort(new[] { 3, 1, 2 })', '2']], 'static int BubbleSort(int[] items)\n{\n    \n}', `
static int BubbleSort(int[] items)
{
    int passes = 0;
    bool swapped = true;
    while (swapped)
    {
        swapped = false;
        passes = passes + 1;
        for (int i = 0; i < items.Length - passes; i++)
        {
            if (items[i] > items[i + 1])
            {
                int temp = items[i];
                items[i] = items[i + 1];
                items[i + 1] = temp;
                swapped = true;
            }
        }
    }
    return passes;
}
static string TrySort(int[] items)
{
    BubbleSort(items);
    return string.Join(",", items);
}`, ['BubbleSort(new[] { 1, 2, 3 }) == 1', 'BubbleSort(new[] { 3, 1, 2 }) == 2', 'TrySort(new[] { 5, 2, 9, 2, 1 }) == "1,2,2,5,9"', 'TrySort(new[] { 4 }) == "4"', 'BubbleSort(new[] { 4, 3, 2, 1 }) == 4'], ['Repeats passes until one makes no swaps', 'Compares each item with the next one', 'Swaps correctly by using a temporary variable', 'Does not go past the end of the array', 'Makes each pass shorter, or gives another correct improvement', 'Counts and returns the number of passes'], ['You need a loop inside a loop.', 'Which index would go past the end when you use i + 1?', 'Use a Boolean variable to remember whether there was a swap.'], ['After each pass the largest remaining item is in place, so the next pass can be one shorter.', 'The last subroutine in this solution only tests the sort.'], 'Losing a value by swapping without a temporary variable.'),
K('merge', '4.3.5.2', 3, 'C#: merging two sorted arrays', 'A subroutine takes two arrays that are each in increasing order, and returns one array with all the items in increasing order. Do not use a built-in sort.', [['Merge(new[] { 1, 4, 9 }, new[] { 2, 3 })', '1, 2, 3, 4, 9']], 'static int[] Merge(int[] a, int[] b)\n{\n    \n}', `
static int[] Merge(int[] a, int[] b)
{
    int[] result = new int[a.Length + b.Length];
    int i = 0;
    int j = 0;
    for (int k = 0; k < result.Length; k++)
    {
        if (j == b.Length || (i < a.Length && a[i] <= b[j]))
        {
            result[k] = a[i];
            i = i + 1;
        }
        else
        {
            result[k] = b[j];
            j = j + 1;
        }
    }
    return result;
}`, ['string.Join(",", Merge(new[] { 1, 4, 9 }, new[] { 2, 3 })) == "1,2,3,4,9"', 'string.Join(",", Merge(new int[0], new[] { 2, 3 })) == "2,3"', 'string.Join(",", Merge(new[] { 5 }, new int[0])) == "5"', 'string.Join(",", Merge(new[] { 2, 2 }, new[] { 2, 7 })) == "2,2,2,7"'], ['Creates a result array of the correct length', 'Keeps a separate position for each array', 'Compares the two front items and takes the smaller', 'Moves only the position of the array that was used', 'Deals correctly with one array running out', 'Returns the merged array'], ['Keep a position in each array.', 'Which of the two front items comes next?', 'What happens when one array has no items left?'], ['Each step moves one item, so merging takes O(n) time for n items altogether.'], 'Reading past the end of an array when it runs out first.'),
K('caesar', '4.5.6.10', 2, 'C#: Caesar cipher', 'A subroutine takes a message and a shift, and returns the message encrypted with a Caesar cipher. Capital letters are moved along the alphabet, and every other character stays the same. The shift may be negative.', [['Caesar("XYZ!", 3)', '"ABC!"'], ['Caesar("ABC", -1)', '"ZAB"']], 'static string Caesar(string message, int shift)\n{\n    \n}', `
static string Caesar(string message, int shift)
{
    string result = "";
    foreach (char c in message)
    {
        if (c >= 'A' && c <= 'Z')
        {
            int position = ((c - 'A' + shift) % 26 + 26) % 26;
            result = result + (char)('A' + position);
        }
        else
        {
            result = result + c;
        }
    }
    return result;
}`, ['Caesar("XYZ!", 3) == "ABC!"', 'Caesar("ABC", -1) == "ZAB"', 'Caesar("HELLO WORLD", 0) == "HELLO WORLD"', 'Caesar(Caesar("SECRET", 17), -17) == "SECRET"', 'Caesar("A", 27) == "B"'], ['Loops through every character', 'Leaves characters that are not capital letters unchanged', 'Turns a letter into a number from 0 to 25', 'Adds the shift and uses MOD 26', 'Deals with negative shifts', 'Turns the number back into a letter and builds the result'], ['Turn each letter into a number: A is 0.', 'What must happen after Z?', 'In C#, % can give a negative answer. How can you correct this?'], ['Adding 26 before the second % makes the answer positive, even for a negative shift.'], 'Forgetting that % gives a negative result for a negative number in C#.'),
K('rle', '4.5.6.9', 3, 'C#: run length encoding', 'A subroutine takes a string of letters and returns its run length encoding. Each run is replaced by its length and then the letter.', [['RunLength("AAABCC")', '"3A1B2C"'], ['RunLength("")', '""']], 'static string RunLength(string text)\n{\n    \n}', `
static string RunLength(string text)
{
    string result = "";
    int i = 0;
    while (i < text.Length)
    {
        int start = i;
        while (i < text.Length && text[i] == text[start])
        {
            i = i + 1;
        }
        result = result + (i - start) + text[start];
    }
    return result;
}`, ['RunLength("AAABCC") == "3A1B2C"', 'RunLength("") == ""', 'RunLength("Z") == "1Z"', 'RunLength("ABAB") == "1A1B1A1B"', 'RunLength("AAAAAAAAAAAA") == "12A"'], ['Goes through the whole string', 'Finds where each run ends', 'Counts the length of each run', 'Does not go past the end of the string', 'Adds the length and then the letter to the result', 'Includes the last run'], ['Remember where the current run started.', 'Keep going while the letter is the same.', 'Check the index before you read the character.'], ['The inner loop moves to the end of a run, and the difference between the two positions is its length.'], 'Missing the last run because nothing comes after it.'),
K('compose', '4.12.1.5', 3, 'C#: composing functions', 'A subroutine takes two functions, each from an integer to an integer, and returns a new function that applies the first one and then the second one.', [['Compose(n => n + 1, n => n * 2)(5)', '12']], 'static Func<int, int> Compose(Func<int, int> first, Func<int, int> second)\n{\n    \n}', `
static Func<int, int> Compose(Func<int, int> first, Func<int, int> second)
{
    return n => second(first(n));
}`, ['Compose(n => n + 1, n => n * 2)(5) == 12', 'Compose(n => n * 2, n => n + 1)(5) == 11', 'Compose(Compose(n => n + 1, n => n + 1), n => n * n)(1) == 9'], ['Returns a function, not a number', 'Uses n as the argument of the first function', 'Passes the result of the first function to the second', 'Uses the functions in the correct order'], ['The result must itself be a function. Use =>.', 'Which function is used on n?', 'What is given to the second function?'], ['Functions are first-class objects, so a function can be made and returned like any other value.'], 'Applying the second function first.'),
K('sumsquares', '4.12.2.1', 2, 'C#: map, filter and reduce', 'In C#, Select is map, Where is filter and Aggregate is reduce. Use these three, and no loops, to write a subroutine that returns the sum of the squares of the even numbers in an array.', [['SumEvenSquares(new[] { 1, 2, 3, 4 })', '20']], 'static int SumEvenSquares(int[] numbers)\n{\n    \n}', `
static int SumEvenSquares(int[] numbers)
{
    return numbers
        .Where(n => n % 2 == 0)
        .Select(n => n * n)
        .Aggregate(0, (total, n) => total + n);
}`, ['SumEvenSquares(new[] { 1, 2, 3, 4 }) == 20', 'SumEvenSquares(new int[0]) == 0', 'SumEvenSquares(new[] { 3, 5 }) == 0', 'SumEvenSquares(new[] { -2, 6 }) == 40'], ['Uses Where to keep the even numbers', 'Uses Select to square each number', 'Uses Aggregate to add the results', 'Starts the total at 0, so that an empty array works'], ['Do the three steps in order: keep, change, combine.', 'What is the test for an even number?', 'Aggregate needs a starting value and a function of two values.'], ['The filter comes first, then the map, and the fold gives one number.'], 'Leaving out the starting value, which causes an exception for an empty array.'),
];
