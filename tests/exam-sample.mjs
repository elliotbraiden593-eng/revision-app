// A small exam practice file for the tests. The program is made up. Real ones are private and never in this repository (see docs/EXAM-FILE.md).
export const PROGRAM = `using System;
using System.IO;

class Shelf
{
    protected int Books = 0;

    public virtual void AddBooks(int Number)
    {
        Books += Number;
    }

    public virtual int GetBooks()
    {
        return Books;
    }
}

class Program
{
    static void Main()
    {
        Shelf S = new Shelf();
        Console.Write("How many? ");
        S.AddBooks(Convert.ToInt32(Console.ReadLine()));
        Console.WriteLine("Books: " + S.GetBooks());
    }
}
`;
export const SOLVED = PROGRAM.replace('        Books += Number;', '        if (Number > 0)\n        {\n            Books += Number;\n        }');
export const sample = () => ({ app: 'revision-exam', version: 1, id: 'sample', title: 'Sample: The shelf', about: 'A made-up program.', program: PROGRAM, files: { 'shelf.txt': '3\n4\n' },
  guide: [{ title: 'One shelf', text: 'The class `Shelf` has **one** attribute.\n\n- it is protected\n- it starts at 0\n\n```\nBooks = 0\n```' }],
  asks: [
    { id: 'sampone', topic: '4.1.2.3', level: 1, group: 'The class Shelf', title: 'Name an attribute', ask: 'Name the attribute of `Shelf` and say what `protected` means.', marks: ['The attribute is `Books`', 'It can be used in the class and its subclasses'], model: 'It is `Books`.' },
    { id: 'samptwo', topic: '4.4.1.4', level: 2, group: 'The class Shelf', title: 'Two advantages', ask: 'Give two advantages of `GetBooks`.', marks: ['It only reads', 'It can be overridden', 'The storage can change'], need: 2, model: 'It only reads, and it can be overridden.' }],
  tasks: [
    { id: 'samptask', topic: '4.1.1.2', level: 1, kind: 'write', marks: 3, minutes: 5, title: 'No negative numbers', task: 'Change `AddBooks` so that a number below 0 changes nothing.', note: 'The check belongs into the class.', hints: ['Look at `AddBooks`.', 'Use selection.', 'Only add if `Number > 0`.'], files: { 'shelf.txt': '3\n4\n' }, tests: [{ in: ['4'], has: ['Books: 4'] }, { in: ['-4'], has: ['Books: 0'], hide: true, tip: 'a negative number' }], show: [['In `AddBooks` in the class `Shelf`:', '  {\n-     Books += Number;\n+     if (Number > 0)\n+     {\n+         Books += Number;\n+     }\n  }']] },
    { id: 'samppredict', topic: '4.1.1.3', level: 1, kind: 'predict', marks: 2, minutes: 3, title: 'Half of seven', task: 'What does it print?', note: 'Integer division.', hints: ['Both are integers.', 'The decimal places go.', 'It is not 4.'], code: 'using System;\n\nclass Program\n{\n    static void Main()\n    {\n        Console.WriteLine(7 / 2);\n    }\n}\n', out: '3\n' }] });
