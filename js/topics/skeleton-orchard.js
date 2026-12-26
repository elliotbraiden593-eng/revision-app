// Skeleton program 1: Orchard Robot. Original program for Computer Science Paper 1 practice.
import { EX, PICK, TXT, code } from '../core/kit.js';
import { tbl } from '../core/draw.js';
import { skeleton } from './skeleton-kit.js';
const P = skeleton('orchard', 'Orchard Robot', 'A robot moves round an orchard and picks fruit. The user types letters: L turns left, R turns right, F moves forward and P picks fruit.', String.raw`
using System;

class Plot
{
    protected char symbol;

    public Plot()
    {
        symbol = '.';
    }

    public char GetSymbol()
    {
        return symbol;
    }

    public virtual int GetCost()
    {
        return 1;
    }

    public virtual bool CanEnter()
    {
        return true;
    }

    public virtual int Pick()
    {
        return 0;
    }
}

class Mud : Plot
{
    public Mud()
    {
        symbol = '~';
    }

    public override int GetCost()
    {
        return 3;
    }
}

class Rock : Plot
{
    public Rock()
    {
        symbol = '#';
    }

    public override bool CanEnter()
    {
        return false;
    }
}

class Tree : Plot
{
    private const int MostPicked = 4;
    private int fruit;

    public Tree(int startFruit)
    {
        symbol = 'T';
        fruit = startFruit;
    }

    public override int GetCost()
    {
        return 2;
    }

    public override int Pick()
    {
        int picked = Math.Min(MostPicked, fruit);
        fruit = fruit - picked;
        if (fruit == 0)
        {
            symbol = 't';
        }
        return picked;
    }
}

class Robot
{
    private static readonly int[] RowChange = { -1, 0, 1, 0 };
    private static readonly int[] ColumnChange = { 0, 1, 0, -1 };
    private int row;
    private int column;
    private int facing;
    private int battery;
    private int basket;

    public Robot(int startRow, int startColumn, int startBattery)
    {
        row = startRow;
        column = startColumn;
        battery = startBattery;
        facing = 0;
        basket = 0;
    }

    public int GetRow()
    {
        return row;
    }

    public int GetColumn()
    {
        return column;
    }

    public int GetBattery()
    {
        return battery;
    }

    public int GetBasket()
    {
        return basket;
    }

    public char GetSymbol()
    {
        return "^>v<"[facing];
    }

    public int GetNextRow()
    {
        return row + RowChange[facing];
    }

    public int GetNextColumn()
    {
        return column + ColumnChange[facing];
    }

    public void Turn(int quarterTurns)
    {
        facing = (facing + quarterTurns) % 4;
    }

    public void Move(int cost)
    {
        row = GetNextRow();
        column = GetNextColumn();
        battery = battery - cost;
    }

    public void AddFruit(int amount)
    {
        basket = basket + amount;
    }
}

class Orchard
{
    private Plot[,] plots;
    private int rows;
    private int columns;
    private Robot robot;

    public Orchard(string[] plan, int battery)
    {
        rows = plan.Length;
        columns = plan[0].Length;
        plots = new Plot[rows, columns];
        for (int row = 0; row < rows; row++)
        {
            for (int column = 0; column < columns; column++)
            {
                char item = plan[row][column];
                plots[row, column] = MakePlot(item);
                if (item == 'R')
                {
                    robot = new Robot(row, column, battery);
                }
            }
        }
    }

    private Plot MakePlot(char item)
    {
        if (char.IsDigit(item))
        {
            return new Tree(item - '0');
        }
        switch (item)
        {
            case '#': return new Rock();
            case '~': return new Mud();
            default: return new Plot();
        }
    }

    public Robot GetRobot()
    {
        return robot;
    }

    private bool IsInside(int row, int column)
    {
        return row >= 0 && row < rows && column >= 0 && column < columns;
    }

    private bool MoveForward()
    {
        int row = robot.GetNextRow();
        int column = robot.GetNextColumn();
        if (!IsInside(row, column) || !plots[row, column].CanEnter())
        {
            return false;
        }
        int cost = plots[row, column].GetCost();
        if (cost > robot.GetBattery())
        {
            return false;
        }
        robot.Move(cost);
        return true;
    }

    public bool RunCommand(char command)
    {
        switch (command)
        {
            case 'L':
                robot.Turn(3);
                return true;
            case 'R':
                robot.Turn(1);
                return true;
            case 'P':
                robot.AddFruit(plots[robot.GetRow(), robot.GetColumn()].Pick());
                return true;
            case 'F':
                return MoveForward();
            default:
                return false;
        }
    }

    public int RunCommands(string commands)
    {
        int worked = 0;
        foreach (char command in commands)
        {
            if (RunCommand(command))
            {
                worked++;
            }
        }
        return worked;
    }

    public string GetPicture()
    {
        string picture = "";
        for (int row = 0; row < rows; row++)
        {
            for (int column = 0; column < columns; column++)
            {
                if (row == robot.GetRow() && column == robot.GetColumn())
                {
                    picture = picture + robot.GetSymbol();
                }
                else
                {
                    picture = picture + plots[row, column].GetSymbol();
                }
            }
            picture = picture + "\n";
        }
        return picture;
    }
}

class Program
{
    static void Main()
    {
        string[] plan = { "R.3.", ".#~5", "2..." };
        Orchard orchard = new Orchard(plan, 20);
        string commands = "";
        while (commands != "Q")
        {
            Console.Write(orchard.GetPicture());
            Console.WriteLine($"Battery {orchard.GetRobot().GetBattery()}, fruit {orchard.GetRobot().GetBasket()}");
            Console.Write("Type commands, or Q to stop: ");
            commands = Console.ReadLine();
            if (commands != "Q")
            {
                Console.WriteLine($"{orchard.RunCommands(commands)} commands worked");
            }
        }
    }
}
`);
const { task, ask, trace, show } = P, plan = '{ "R.3.", ".#~5", "2..." }';

// ---------- Section C: questions about the program
const D4 = [[-1, 0], [0, 1], [1, 0], [0, -1]];
const sim = (g, cmds, bat) => { let r = 0, c = 0, f = 0, b = bat, k = 0, w = 0; const T = {}; g.forEach((x, i) => [...x].forEach((ch, z) => { if (ch === 'R') [r, c] = [i, z]; if (/\d/.test(ch)) T[`${i},${z}`] = +ch; })); const H = []; for (const x of cmds) { let ok = true; if (x === 'L') f = (f + 3) % 4; else if (x === 'R') f = (f + 1) % 4; else if (x === 'P') { const q = Math.min(4, T[`${r},${c}`] ?? 0); if (q) T[`${r},${c}`] -= q; k += q; } else if (x === 'F') { const a = r + D4[f][0], z = c + D4[f][1], ch = g[a]?.[z], cost = ch === undefined || ch === '#' ? 1e9 : /\d/.test(ch) ? 2 : ch === '~' ? 3 : 1; if (cost > b) ok = false; else { r = a; c = z; b -= cost; } } else ok = false; w += ok; H.push([x, r, c, 'north east south west'.split(' ')[f], b, k]); } return { r, c, b, k, w, f, H }; };
trace('4.1.2.3', 'run', 3, 'Orchard Robot: following commands', r => {
  const g = Array.from({ length: 3 }, (_, i) => Array.from({ length: 4 }, (_, k) => (i + k ? r.pick(['.', '.', '.', '#', '~', '3', '5', '6', '7']) : 'R')).join('')), cmds = `R${Array.from({ length: r.int(8, 10) }, () => r.pick([...'FFFFPLR'])).join('')}`, bat = r.int(6, 9), S = sim(g, cmds, bat); if (S.k < 3 || S.w > cmds.length - 1 || S.w < cmds.length - 3 || S.r + S.c < 2 || /LR|RL|RR|LL/.test(cmds)) return null;
  return { q: `This code is run.${code(`string[] plan = { ${g.map(x => `"${x}"`).join(', ')} };\nOrchard orchard = new Orchard(plan, ${bat});\nConsole.WriteLine(orchard.RunCommands("${cmds}"));`)}`,
    p: [['What number does the code display?', EX(S.w), 'Some commands do not work', String(S.w)], ['In which row is the robot at the end?', EX(S.r), String(S.r)], ['In which column is the robot at the end?', EX(S.c), String(S.c)], ['What is the value of <code>battery</code> at the end?', EX(S.b), String(S.b)], ['What is the value of <code>basket</code> at the end?', EX(S.k), String(S.k)]],
    h: ['The robot starts by facing north. Rows and columns are numbered from 0.', 'Find the cost of each plot before the robot enters it.', 'MostPicked limits the fruit for each P command.'], s: [tbl([['Command', 'Row', 'Column', 'Facing', 'Battery', 'Basket'], ...S.H])], m: 'Taking away battery when a move is not possible.',
    run: { body: `string[] plan = { ${g.map(x => `"${x}"`).join(', ')} };\nOrchard orchard = new Orchard(plan, ${bat});\nConsole.WriteLine(orchard.RunCommands("${cmds}"));\nRobot robot = orchard.GetRobot();\nConsole.WriteLine(robot.GetRow());\nConsole.WriteLine(robot.GetColumn());\nConsole.WriteLine(robot.GetBattery());\nConsole.WriteLine(robot.GetBasket());`, out: [S.w, S.r, S.c, S.b, S.k].join('\n') },
    ok: ([w, a, b, c, d]) => { let z = [0, 0], v = [-1, 0], e = bat, n = 0, k = 0; const G = g.map(x => [...x]); for (const x of cmds) { if (x === 'R') { v = [v[1], -v[0]]; n++; } if (x === 'L') { v = [-v[1], v[0]]; n++; } const at = G[z[0]][z[1]]; if (x === 'P') { n++; if (at > '0' && at <= '9') { k += Math.min(+at, 4); G[z[0]][z[1]] = String(Math.max(0, at - 4)); } } if (x === 'F') { const q = [z[0] + v[0], z[1] + v[1]], y = q[0] < 0 || q[1] < 0 || q[0] > 2 || q[1] > 3 ? '#' : G[q[0]][q[1]], co = { '#': 99, '~': 3, '.': 1, R: 1 }[y] ?? 2; if (co <= e) { e -= co; z = q; n++; } } } return w === n && a === z[0] && b === z[1] && c === e && d === k; } };
});
trace('4.1.1.10', 'picture', 2, 'Orchard Robot: the picture', r => {
  const row = Array.from({ length: 5 }, (_, k) => (k ? r.pick(['.', '#', '~', '3', '6', '2']) : 'R')).join(''), n = r.int(1, 4), first = row[1], cmds = first === '#' ? null : `RF${'P'.repeat(n)}`; if (!cmds || !/\d/.test(first)) return null; const left = Math.max(0, first - 4 * n), pic = `${'.'}>${[...row.slice(2)].map(x => (/\d/.test(x) ? 'T' : x)).join('')}`, back = left ? 'T' : 't';
  return { q: `This code is run. The plan has only one row.${code(`string[] plan = { "${row}" };\nOrchard orchard = new Orchard(plan, 10);\norchard.RunCommands("${cmds}");\nConsole.Write(orchard.GetPicture());`)}`,
    p: [['Write the line that is displayed.', TXT(pic, { like: '.^T.#' }), 'The robot is shown with the correct symbol', pic], ['How much fruit is left on the tree where the robot is?', EX(left), String(left)], ['Which symbol will this plot have when the robot leaves it?', PICK(r, [back, back === 'T' ? 't' : 'T', '.', first]), back]],
    h: ['The robot turns right, so it faces east. Which symbol is that?', 'Each P picks up to 4 fruit.', 'Look at what Pick does when no fruit is left.'], s: [`The robot moves to column 1. It picks ${first - left} of the ${first} fruit.`, `The line is <code>${pic}</code>.`], m: 'Writing the digits from the plan. The picture uses the symbol of each object.',
    run: { body: `string[] plan = { "${row}" };\nOrchard orchard = new Orchard(plan, 10);\norchard.RunCommands("${cmds}");\nConsole.Write(orchard.GetPicture());\norchard.RunCommands("LL");\nConsole.WriteLine(orchard.GetPicture()[0]);\norchard.RunCommands("F");\nConsole.WriteLine(orchard.GetPicture()[1]);`, out: `${pic}\n.\n${back}` },
    ok: ([a, b, c]) => { const L = [...row].map(x => (x > '0' && x <= '9' ? 'T' : x)); L[0] = '.'; L[1] = '>'; let f = +first; for (let i = 0; i < n; i++) f = f > 4 ? f - 4 : 0; return a === L.join('') && b === f && c === (f ? 'T' : 't'); } };
});
ask('4.1.1.6', 'names', 1, 'Orchard Robot: identifiers', 'Look at the whole program.', [['Write the identifier of a class that inherits from another class.', 'Mud, Rock or Tree'], ['Write the identifier of a constant.', 'MostPicked'], ['Write the identifier of a two-dimensional array.', 'plots'], ['Write the identifier of a subroutine that returns a Boolean value.', 'CanEnter, IsInside, MoveForward or RunCommand']], ['An identifier is a name that the programmer chose.', 'A constant is declared with the word const.', 'Look for bool before the name of a subroutine.'], 'Writing a whole line of code. Only the name is needed.');
ask('4.1.1.3', 'turn', 3, 'Orchard Robot: turning', `Look at the subroutine Turn in the class Robot, and at the way RunCommand uses it.${show('public void Turn(')}`, [['Explain why the command L uses the value 3.', 'Three quarter turns to the right leave the robot in the same direction as one quarter turn to the left'], ['Explain the purpose of <code>% 4</code>.', 'It gives the remainder after dividing by 4', 'So facing stays between 0 and 3, and is always a valid index of the arrays RowChange and ColumnChange'], ['A programmer uses <code>robot.Turn(-1)</code> for the command L. Explain why this can cause an error.', 'If facing is 0, then (0 – 1) % 4 is –1 in C#', 'So the array index is out of range']], ['The values 0, 1, 2 and 3 mean north, east, south and west.', 'Try facing = 3 and one turn to the right.', 'In C#, the remainder of a negative number is negative or zero.'], 'Saying only “it is MOD”, without explaining why the program needs it.');
ask('4.1.2.3', 'poly', 3, 'Orchard Robot: overriding', `Look at the subroutine MoveForward.${show('private bool MoveForward(')}`, [['The array plots contains objects of different classes. Explain how the call <code>plots[row, column].GetCost()</code> finds the correct cost.', 'GetCost is a virtual method in Plot and is overridden in Mud and Tree', 'The class of the object in the array decides which version runs', 'This is polymorphism'], ['What value does GetCost return for a Rock object? Explain your answer.', '1, because Rock does not override GetCost, so it inherits the version in Plot'], ['Explain why this design makes it easy to add a new kind of plot.', 'A new subclass can override the methods that are different', 'MoveForward does not need to change']], ['Find every version of GetCost in the program.', 'Which class does the object belong to? It is decided when the object is made.', 'Which subroutines would you change to add ice plots?'], 'Saying that MoveForward tests the type of the plot. It does not.');
ask('4.1.1.5', 'short', 3, 'Orchard Robot: the order of conditions', `Look at the first if statement in MoveForward.${show('private bool MoveForward(')}`, [['The two conditions are written in the opposite order. Describe a situation in which the program would stop with an error, and explain why.', 'The robot is at the edge of the orchard and faces outwards', 'plots[row, column] would be used with an index outside the array, before IsInside is tested'], ['Explain why this error does not happen in the program as it is written.', 'When the first condition is true, the second condition is not evaluated, because true OR anything is true']], ['Think about a robot in row 0 that faces north.', 'What does || do when its left side is true?', 'Which condition protects the array?'], 'Saying that the order never matters for OR. The result is the same, but the second test may cause an error.');
ask('4.1.2.2', 'relations', 2, 'Orchard Robot: how the classes are connected', 'Look at the classes Plot, Tree, Robot and Orchard.', [['Name the relationship between Tree and Plot.', 'Inheritance (a Tree is a Plot)'], ['Name the relationship between Orchard and Robot. Give a reason from the program.', 'Composition', 'The robot is made in the constructor of Orchard, so it does not exist without the orchard'], ['Explain why symbol is protected in Plot, but fruit is private in Tree.', 'The subclasses need to change symbol', 'No other class needs to use fruit directly, so it is hidden (encapsulation)']], ['Try the sentences “a … is a …” and “a … has a …”.', 'Where is the Robot object created?', 'Which classes assign a value to symbol?'], 'Saying that Robot inherits from Orchard because it is used inside it.');
ask('4.4.4.3', 'cost', 3, 'Orchard Robot: time and memory', `Look at the subroutine GetPicture.${show('public string GetPicture(')}`, [['An orchard has n rows and n columns. State the time complexity of the nested loops, and give a reason.', 'O(n²)', 'The inner loop runs n times for each of the n rows'], ['Strings in C# cannot be changed after they are made. Explain what this means for the line that adds a symbol to picture.', 'A new string is made each time, and all the earlier characters are copied, so it takes extra time']], ['Count how many times the inner part runs.', 'What happens when n is doubled?', 'Where is the result of picture + symbol stored?'], 'Writing O(2n) for two nested loops. The numbers are multiplied, not added.');

// ---------- Section D: changes to the program
task('4.1.1.10', 'back', 3, 'Orchard Robot: moving backwards', '<p>Add a command B. It moves the robot one plot backwards. The robot does not change the direction in which it faces. All the rules for moving forward also apply to B.</p>', [{ line: "case 'F':", to: "case 'B':\n    robot.Turn(2);\n    bool moved = MoveForward();\n    robot.Turn(2);\n    return moved;\ncase 'F':" }],
  ['Adds a case for B in RunCommand', 'Finds the plot behind the robot', 'Uses the same checks as for a forward move (edge, rock and battery)', 'The robot faces the same way after the move, also when the move fails', 'Returns true or false correctly'], ['Which subroutine decides what each letter does?', 'What happens if the robot turns round, moves forward and turns round again?', 'Make sure that the second turn happens before the return.'], ['A half turn is Turn(2). Turning twice brings the robot back to its first direction, and MoveForward already has all the checks.'], 'Returning the result of MoveForward before the second turn. The robot then faces the wrong way.',
  [[`Orchard o = new Orchard(new string[] { "R", ".", "." }, 9); int w = o.RunCommands("BB");`, 'w == 2 && o.GetRobot().GetRow() == 2 && o.GetRobot().GetSymbol() == \'^\' && o.GetRobot().GetBattery() == 7'], [`Orchard o = new Orchard(new string[] { "R", "#" }, 9); int w = o.RunCommands("B");`, 'w == 0 && o.GetRobot().GetRow() == 0 && o.GetRobot().GetSymbol() == \'^\'']],
  ['Test your program with the plan in Main and the commands <code>BBRFPB</code>. How many commands work?', EX(6), '6 (every command works)', `Orchard o = new Orchard(new string[] ${plan}, 20); int w = o.RunCommands("BBRFPB");`, 'w']);
task('4.1.2.3', 'charger', 3, 'Orchard Robot: a charging plot', '<p>Add a class Charger, which is a new kind of plot. In a plan it is shown by the character + and it has the symbol +. The cost of entering it is 1.</p><p>When the robot enters a charger, 10 is added to its battery. Each charger works only once. After that, its symbol becomes . and it gives no more charge.</p>', [{ add: 'class Rock : Plot', code: "class Charger : Plot\n{\n    private bool used;\n\n    public Charger()\n    {\n        symbol = '+';\n        used = false;\n    }\n\n    public override int GetCharge()\n    {\n        if (used)\n        {\n            return 0;\n        }\n        used = true;\n        symbol = '.';\n        return 10;\n    }\n}" }, { add: 'public virtual int Pick()', code: 'public virtual int GetCharge()\n{\n    return 0;\n}' }, { add: 'public void AddFruit(', code: 'public void AddBattery(int amount)\n{\n    battery = battery + amount;\n}' }, { line: "case '~': return new Mud();", to: "case '~': return new Mud();\ncase '+': return new Charger();" }, { line: 'robot.Move(cost);', to: 'robot.Move(cost);\nrobot.AddBattery(plots[row, column].GetCharge());' }],
  ['Makes a class Charger that inherits from Plot', 'The constructor sets the symbol to +', 'Stores whether the charger has been used, as a private attribute', 'Gives a charge of 10 the first time and 0 after that', 'Changes the symbol to . after the first use', 'Has a virtual method in Plot, or another way to use the charger without errors on other plots', 'Adds a way to increase battery in Robot', 'Adds the character + to MakePlot', 'Adds the charge in MoveForward after the move'], ['Start with a copy of the class Rock.', 'MoveForward works with a Plot, so Plot needs a version of any new method.', 'battery is private in Robot, so add a method to change it.'], ['The new method GetCharge returns 0 for normal plots and is overridden in Charger. MoveForward can call it on every plot, so no test of the type is needed.'], 'Adding the charge before the check of the battery. The robot must be able to pay the cost of entering first.',
  [[`Orchard o = new Orchard(new string[] { "R+." }, 5); o.RunCommands("RF");`, 'o.GetRobot().GetBattery() == 14'], [`Orchard o = new Orchard(new string[] { "R+." }, 5); o.RunCommands("RFFLLF");`, 'o.GetRobot().GetBattery() == 12'], [`Orchard o = new Orchard(new string[] { "R+." }, 5); string before = o.GetPicture(); o.RunCommands("RFF");`, 'before == "^+.\\n" && o.GetPicture() == "..>\\n"'], [`Orchard o = new Orchard(new string[] { "R+" }, 0); o.RunCommands("RF");`, 'o.GetRobot().GetBattery() == 0']],
  ['Test your program with the plan <code>"R+~+"</code>, a battery of 3 and the commands <code>RFFF</code>. What is the battery at the end?', EX(18), '18', 'Orchard o = new Orchard(new string[] { "R+~+" }, 3); o.RunCommands("RFFF");', 'o.GetRobot().GetBattery()']);
task('4.1.1.7', 'repeat', 4, 'Orchard Robot: repeated commands', '<p>Change RunCommands so that a number can be written before a letter. The number says how many times the command is carried out. For example, <code>12FR3P</code> means 12 forward moves, one right turn and three picks. The number can have more than one digit.</p><p>The subroutine must still return how many commands worked. In the example, there are 16 commands in total.</p>', [{ swap: 'public int RunCommands(', code: "public int RunCommands(string commands)\n{\n    int worked = 0;\n    int number = 0;\n    bool hasNumber = false;\n    foreach (char command in commands)\n    {\n        if (char.IsDigit(command))\n        {\n            number = number * 10 + (command - '0');\n            hasNumber = true;\n        }\n        else\n        {\n            int times = hasNumber ? number : 1;\n            for (int i = 0; i < times; i++)\n            {\n                if (RunCommand(command))\n                {\n                    worked++;\n                }\n            }\n            number = 0;\n            hasNumber = false;\n        }\n    }\n    return worked;\n}" }],
  ['Tests whether each character is a digit', 'Changes the digit character to its value', 'Builds a number with more than one digit (multiplies by 10 and adds, or joins the digits)', 'Repeats the command the correct number of times', 'Uses 1 when there is no number', 'Sets the number back before the next command', 'Counts only the commands that work'], ['Read one character at a time, as the program does now.', 'When you read 1 and then 2, how do you make 12?', 'What must happen to the number after a letter has been used?'], ['Each digit makes the number ten times bigger and adds the new digit. A letter uses the number and then clears it.', 'The variable hasNumber shows the difference between “no number” and the number 0.'], 'Using only one digit, so that 12F is read as 1 and then 2F.',
  [['Orchard o = new Orchard(new string[] { "R............." }, 50); int w = o.RunCommands("R12F");', 'w == 13 && o.GetRobot().GetColumn() == 12'], ['Orchard o = new Orchard(new string[] { "R9" }, 50); int w = o.RunCommands("RF3P2L");', 'w == 7 && o.GetRobot().GetBasket() == 9'], ['Orchard o = new Orchard(new string[] { "R.." }, 50); int w = o.RunCommands("R5F");', 'w == 3'], ['Orchard o = new Orchard(new string[] { "R.." }, 50); int w = o.RunCommands("R0FF");', 'w == 2 && o.GetRobot().GetColumn() == 1']],
  ['Test your program with the plan in Main and the commands <code>R2F2P10F</code>. How many commands work?', EX(6), '6 (one turn, two moves, two picks and one more move)', `Orchard o = new Orchard(new string[] ${plan}, 20); int w = o.RunCommands("R2F2P10F");`, 'w']);
task('4.2.1.2', 'left', 3, 'Orchard Robot: counting the fruit', '<p>Add a public subroutine FruitLeft to the class Orchard. It returns the total amount of fruit that is still on all the trees. It must not change the fruit on any tree.</p>', [{ add: 'public virtual int Pick()', code: 'public virtual int GetFruit()\n{\n    return 0;\n}' }, { add: 'public override int Pick()', code: 'public override int GetFruit()\n{\n    return fruit;\n}' }, { add: 'public string GetPicture()', code: 'public int FruitLeft()\n{\n    int total = 0;\n    for (int row = 0; row < rows; row++)\n    {\n        for (int column = 0; column < columns; column++)\n        {\n            total = total + plots[row, column].GetFruit();\n        }\n    }\n    return total;\n}' }],
  ['Adds a method to get the fruit from a Tree', 'The method works for every kind of plot (a virtual method in Plot, or a test of the type)', 'FruitLeft uses nested loops that visit every plot', 'Adds each amount to a total that starts at 0', 'Returns the total after the loops'], ['fruit is private in Tree. How can another class read it?', 'The array contains Plot objects, so the new method must exist in Plot.', 'GetPicture shows how to visit every plot.'], ['GetFruit returns 0 for a normal plot and is overridden in Tree. The nested loops add the values for the whole array.'], 'Using Pick to count the fruit. That changes the trees, and it counts at most 4 for each one.',
  [[`Orchard o = new Orchard(new string[] ${plan}, 20); int a = o.FruitLeft(); int b = o.FruitLeft();`, 'a == 10 && b == 10'], ['Orchard o = new Orchard(new string[] { "R.", "#~" }, 20);', 'o.FruitLeft() == 0']],
  ['Test your program with the plan in Main and the commands <code>RFFP</code>. What does FruitLeft return?', EX(7), '7', `Orchard o = new Orchard(new string[] ${plan}, 20); o.RunCommands("RFFP");`, 'o.FruitLeft()']);
task('4.1.1.16', 'reach', 4, 'Orchard Robot: can the robot get there?', '<p>Add a public subroutine CanReach to the class Orchard. It takes a row and a column. It returns true if there is a route from the robot to that plot which does not go through rocks or outside the orchard. Ignore the battery.</p><p>Use a recursive subroutine to search the orchard.</p>', [{ add: 'public string GetPicture()', code: 'public bool CanReach(int targetRow, int targetColumn)\n{\n    bool[,] visited = new bool[rows, columns];\n    return Search(robot.GetRow(), robot.GetColumn(), targetRow, targetColumn, visited);\n}\n\nprivate bool Search(int row, int column, int targetRow, int targetColumn, bool[,] visited)\n{\n    if (!IsInside(row, column) || visited[row, column] || !plots[row, column].CanEnter())\n    {\n        return false;\n    }\n    if (row == targetRow && column == targetColumn)\n    {\n        return true;\n    }\n    visited[row, column] = true;\n    return Search(row - 1, column, targetRow, targetColumn, visited)\n        || Search(row, column + 1, targetRow, targetColumn, visited)\n        || Search(row + 1, column, targetRow, targetColumn, visited)\n        || Search(row, column - 1, targetRow, targetColumn, visited);\n}' }],
  ['CanReach has two integer parameters and returns a Boolean value', 'Starts the search at the position of the robot', 'Base case: outside the orchard', 'Base case: a rock', 'Base case: the target has been found', 'Records the plots that have been visited', 'Stops at a plot that has already been visited, so the recursion ends', 'Calls itself for all four neighbours', 'Combines the four results correctly (true if any of them is true)'], ['The search is depth-first. Each call deals with one plot.', 'Which calls can return an answer at once? These are the base cases.', 'Without a record of visited plots, two neighbours would call each other without end.'], ['The base cases are: outside, already visited, rock, and target found. In every other case the plot is marked and the four neighbours are searched.', 'IsInside is tested first, so the arrays are never used with a bad index.'], 'Not recording visited plots. The program then stops with a stack overflow.',
  [['Orchard o = new Orchard(new string[] { "R#.", ".#.", "..." }, 1);', 'o.CanReach(0, 2) && o.CanReach(0, 0) && !o.CanReach(0, 1) && !o.CanReach(5, 5) && !o.CanReach(-1, 0)'], ['Orchard o = new Orchard(new string[] { "R#.", "##.", "..." }, 1);', '!o.CanReach(0, 2) && o.CanReach(0, 0)'], ['Orchard o = new Orchard(new string[] { "R~5.", "..#.", "#..#" }, 1);', 'o.CanReach(1, 3) && o.CanReach(2, 2) && !o.CanReach(2, 3)']]);
task('4.1.1.9', 'plan', 3, 'Orchard Robot: checking the plan', '<p>Change the constructor of Orchard so that it raises an ArgumentException when the plan cannot be used. A plan can be used only if every row has the same length and there is exactly one R.</p><p>Change Main so that it catches the exception and displays the message <code>The plan is not valid</code> instead of stopping with an error.</p>', [{ add: 'private Plot MakePlot(', code: 'private void CheckPlan(string[] plan)\n{\n    int robots = 0;\n    foreach (string line in plan)\n    {\n        if (line.Length != plan[0].Length)\n        {\n            throw new ArgumentException("The rows have different lengths");\n        }\n        foreach (char item in line)\n        {\n            if (item == \'R\')\n            {\n                robots++;\n            }\n        }\n    }\n    if (robots != 1)\n    {\n        throw new ArgumentException("There must be one robot");\n    }\n}' }, { line: 'rows = plan.Length;', to: 'CheckPlan(plan);\nrows = plan.Length;' }, { swap: 'static void Main()', code: 'static void Main()\n{\n    string[] plan = { "R.3.", ".#~5", "2..." };\n    try\n    {\n        Orchard orchard = new Orchard(plan, 20);\n        Play(orchard);\n    }\n    catch (ArgumentException)\n    {\n        Console.WriteLine("The plan is not valid");\n    }\n}\n\nstatic void Play(Orchard orchard)\n{\n    string commands = "";\n    while (commands != "Q")\n    {\n        Console.Write(orchard.GetPicture());\n        Console.WriteLine($"Battery {orchard.GetRobot().GetBattery()}, fruit {orchard.GetRobot().GetBasket()}");\n        Console.Write("Type commands, or Q to stop: ");\n        commands = Console.ReadLine();\n        if (commands != "Q")\n        {\n            Console.WriteLine($"{orchard.RunCommands(commands)} commands worked");\n        }\n    }\n}' }],
  ['Compares the length of every row with the first row', 'Counts every R in the plan', 'Raises an ArgumentException when the lengths are different', 'Raises an ArgumentException when there is no R, or more than one', 'Checks the plan before the array is filled', 'Puts the creation of the orchard in a try block in Main', 'Catches the exception and displays the correct message'], ['throw new ArgumentException("…") raises an exception.', 'Do the checks at the start of the constructor, in a new subroutine if you like.', 'The code that can fail goes in try, and the message goes in catch.'], ['CheckPlan looks at every row and counts the robots. The constructor calls it first, so no bad plan is ever used.'], 'Catching the exception inside the constructor. The orchard would then be used with missing data.',
  [[`Orchard o = new Orchard(new string[] ${plan}, 20);`, 'o.GetRobot().GetRow() == 0'], ['', 'Tests.Throws(() => new Orchard(new string[] { "R..", ".." }, 5))'], ['', 'Tests.Throws(() => new Orchard(new string[] { "...", "..." }, 5))'], ['', 'Tests.Throws(() => new Orchard(new string[] { "R..", "..R" }, 5))']]);
export default P.done();
