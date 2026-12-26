// Skeleton program 2: Parcel Depot. Original program for Computer Science Paper 1 practice.
import { EX, LIST, PICK, TXT, code } from '../core/kit.js';
import { tbl } from '../core/draw.js';
import { skeleton } from './skeleton-kit.js';
const P = skeleton('depot', 'Parcel Depot', 'Parcels wait in a line at a depot and are then loaded into vans. The user types the details of each parcel in the form code,town,weight. The letter F at the end shows that a parcel is fragile.', String.raw`
using System;
using System.Collections.Generic;

class Parcel
{
    protected string code;
    protected string town;
    protected int weight;

    public Parcel(string parcelCode, string parcelTown, int parcelWeight)
    {
        code = parcelCode;
        town = parcelTown;
        weight = parcelWeight;
    }

    public string GetCode()
    {
        return code;
    }

    public string GetTown()
    {
        return town;
    }

    public int GetWeight()
    {
        return weight;
    }

    public virtual int GetCost()
    {
        return 3 + 2 * weight;
    }

    public virtual string Describe()
    {
        return $"{code} to {town}, {weight} kg";
    }
}

class FragileParcel : Parcel
{
    public FragileParcel(string parcelCode, string parcelTown, int parcelWeight) : base(parcelCode, parcelTown, parcelWeight)
    {
    }

    public override int GetCost()
    {
        return base.GetCost() + 5;
    }

    public override string Describe()
    {
        return "FRAGILE " + base.Describe();
    }
}

class WaitingLine
{
    private Parcel[] places;
    private int front;
    private int rear;
    private int count;

    public WaitingLine(int size)
    {
        places = new Parcel[size];
        front = 0;
        rear = size - 1;
        count = 0;
    }

    public int GetCount()
    {
        return count;
    }

    public bool Join(Parcel parcel)
    {
        if (count == places.Length)
        {
            return false;
        }
        rear = (rear + 1) % places.Length;
        places[rear] = parcel;
        count++;
        return true;
    }

    public Parcel Peek()
    {
        if (count == 0)
        {
            return null;
        }
        return places[front];
    }

    public Parcel Leave()
    {
        if (count == 0)
        {
            return null;
        }
        Parcel parcel = places[front];
        front = (front + 1) % places.Length;
        count--;
        return parcel;
    }
}

class Van
{
    private const int MostParcels = 4;
    private Parcel[] load = new Parcel[MostParcels];
    private int top = -1;
    private int limit;

    public Van(int weightLimit)
    {
        limit = weightLimit;
    }

    public int GetCount()
    {
        return top + 1;
    }

    public int GetWeight()
    {
        int total = 0;
        for (int i = 0; i <= top; i++)
        {
            total = total + load[i].GetWeight();
        }
        return total;
    }

    public bool Load(Parcel parcel)
    {
        if (top == MostParcels - 1 || GetWeight() + parcel.GetWeight() > limit)
        {
            return false;
        }
        top++;
        load[top] = parcel;
        return true;
    }

    public Parcel Unload()
    {
        if (top == -1)
        {
            return null;
        }
        Parcel parcel = load[top];
        top--;
        return parcel;
    }
}

class Depot
{
    private WaitingLine line = new WaitingLine(6);
    private List<Van> vans = new List<Van>();

    public void AddVan(int weightLimit)
    {
        vans.Add(new Van(weightLimit));
    }

    public Van GetVan(int number)
    {
        return vans[number];
    }

    public int GetWaiting()
    {
        return line.GetCount();
    }

    private Parcel MakeParcel(string details)
    {
        string[] items = details.Split(',');
        int weight = int.Parse(items[2]);
        if (items.Length == 4 && items[3] == "F")
        {
            return new FragileParcel(items[0], items[1], weight);
        }
        return new Parcel(items[0], items[1], weight);
    }

    public bool AddParcel(string details)
    {
        return line.Join(MakeParcel(details));
    }

    public int LoadVans()
    {
        int loaded = 0;
        bool placed = true;
        while (line.GetCount() > 0 && placed)
        {
            Parcel parcel = line.Peek();
            placed = false;
            for (int i = 0; i < vans.Count && !placed; i++)
            {
                placed = vans[i].Load(parcel);
            }
            if (placed)
            {
                line.Leave();
                loaded++;
            }
        }
        return loaded;
    }

    public void Report()
    {
        Console.WriteLine($"{line.GetCount()} parcels are waiting");
        for (int i = 0; i < vans.Count; i++)
        {
            Console.WriteLine($"Van {i}: {vans[i].GetCount()} parcels, {vans[i].GetWeight()} kg");
        }
    }
}

class Program
{
    static void Main()
    {
        Depot depot = new Depot();
        depot.AddVan(20);
        depot.AddVan(12);
        string details = "";
        while (details != "END")
        {
            depot.Report();
            Console.Write("Parcel, LOAD or END: ");
            details = Console.ReadLine();
            if (details == "LOAD")
            {
                Console.WriteLine($"{depot.LoadVans()} parcels loaded");
            }
            else if (details != "END")
            {
                Console.WriteLine(depot.AddParcel(details) ? "Added" : "The line is full");
            }
        }
    }
}
`);
const { task, ask, trace, show } = P, TOWNS = ['Leeds', 'York', 'Derby', 'Truro', 'Bath', 'Hull'], j = a => a.join(', ');

// ---------- Section C
trace('4.2.2.1', 'line', 3, 'Parcel Depot: the circular queue', r => {
  const size = r.int(4, 5), ops = Array.from({ length: r.int(9, 11) }, (_, i) => (i < 2 || r.chance(.62) ? 'J' : 'L')); let n = 0, c = 0, f = 0, e = size - 1, fails = 0; const L = [], H = []; for (const o of ops) { if (o === 'J') { n++; if (c === size) fails++; else { e = (e + 1) % size; L[e] = `P${n}`; c++; } } else if (c) { f = (f + 1) % size; c--; } else return null; H.push([o === 'J' ? `Join P${n}` : 'Leave', f, e, c]); } if (fails !== 1 || e > f && L.length < size || c < 2 || n <= size) return null; const body = ops.reduce(([s, k], o) => (o === 'J' ? [[...s, `line.Join(new Parcel("P${k}", "${TOWNS[k % 6]}", ${k % 5 + 1}));`], k + 1] : [[...s, 'line.Leave();'], k]), [[], 1])[0].join('\n'), nx = L[f];
  return { q: `This code is run.${code(`WaitingLine line = new WaitingLine(${size});\n${body}`)}`, p: [['What is the value of <code>front</code> at the end?', EX(f), 'Front moves when a parcel leaves', String(f)], ['What is the value of <code>rear</code> at the end?', EX(e), 'Goes back to 0 after the last place', String(e)], ['What is the value of <code>count</code> at the end?', EX(c), String(c)], ['Which parcel would <code>line.Peek()</code> give now? Write its code.', TXT(nx, { like: 'P9' }), nx]],
    h: [`At the start, front is 0 and rear is ${size - 1}.`, 'Join returns false and changes nothing when the queue is full.', 'Draw the array, and keep the values of front, rear and count next to it.'], s: [tbl([['Operation', 'front', 'rear', 'count'], ...H])], m: 'Adding a parcel when the queue is full. One Join does not work here.',
    run: { body: `WaitingLine line = new WaitingLine(${size});\n${body}\nConsole.WriteLine(line.GetCount());\nConsole.WriteLine(line.Peek().GetCode());`, out: `${c}\n${nx}` },
    ok: ([a, b, d, x]) => { const Q = []; let k = 0, out = 0, inn = 0; for (const o of ops) { if (o === 'J') { k++; if (Q.length < size) { Q.push(`P${k}`); inn++; } } else { Q.shift(); out++; } } return a === out % size && b === (inn - 1) % size && d === Q.length && x === Q[0]; } };
});
trace('4.2.3.1', 'vans', 3, 'Parcel Depot: loading two vans', r => {
  const A = r.int(8, 15), B = r.int(5, 10), W = Array.from({ length: r.int(5, 6) }, () => r.int(1, 8)), V = [[], []]; let w = [0, 0], k = 0; for (; k < W.length; k++) { const i = [A, B].findIndex((L, q) => V[q].length < 4 && w[q] + W[k] <= L); if (i < 0) break; V[i].push(k + 1); w[i] += W[k]; } if (k < 4 || V[1].length < 1 || V[0].length < 2 || k === W.length) return null; const body = `Depot depot = new Depot();\ndepot.AddVan(${A});\ndepot.AddVan(${B});\n${W.map((x, i) => `depot.AddParcel("P${i + 1},${TOWNS[i]},${x}");`).join('\n')}\nConsole.WriteLine(depot.LoadVans());`, tp = V[0][V[0].length - 1];
  return { q: `This code is run.${code(body)}`, p: [['What number does the code display?', EX(k), 'Stops at the first parcel that does not fit in any van', String(k)], ['What is the total weight in each van? Give van 0 first.', LIST(w, { like: '10, 4' }), 'Van 0 is correct', j(w)], ['What is the code of the parcel that <code>depot.GetVan(0).Unload()</code> gives now?', TXT(`P${tp}`, { like: 'P9' }), 'The last parcel loaded into van 0', `P${tp}`]],
    h: ['The loop tries van 0 first, then van 1.', 'A van can hold 4 parcels at most, and its total weight must not be more than its limit.', 'A van is a stack.'], s: [`Van 0 holds ${j(V[0].map(x => `P${x} (${W[x - 1]} kg)`))}.`, `Van 1 holds ${j(V[1].map(x => `P${x} (${W[x - 1]} kg)`))}.`, `P${k + 1} (${W[k]} kg) does not fit in either van, so placed is false and the loop stops.`], m: 'Continuing with the next parcel in the line after one that does not fit.',
    run: { body: `${body}\nConsole.WriteLine(depot.GetVan(0).GetWeight());\nConsole.WriteLine(depot.GetVan(1).GetWeight());\nConsole.WriteLine(depot.GetVan(0).Unload().GetCode());`, out: [k, w[0], w[1], `P${tp}`].join('\n') },
    ok: ([a, b, c]) => { let x = [], y = [], n = 0; const s = z => z.reduce((p, q) => p + W[q - 1], 0); while (n < W.length) { const z = n + 1; if (x.length < 4 && s([...x, z]) <= A) x = [...x, z]; else if (y.length < 4 && s([...y, z]) <= B) y = [...y, z]; else break; n++; } return a === n && b.length === 2 && b[0] === s(x) && b[1] === s(y) && c === `P${x.at(-1)}`; } };
});
trace('4.1.2.3', 'cost', 2, 'Parcel Depot: the cost of a parcel', r => {
  const w = r.int(2, 9), v = r.int(2, 9), t0 = r.pick(TOWNS), c = 3 + 2 * w + 5, d = 3 + 2 * v; return { q: `This code is run.${code(`Parcel first = new FragileParcel("K${w}", "${t0}", ${w});\nParcel second = new Parcel("M${v}", "York", ${v});\nConsole.WriteLine(first.GetCost());\nConsole.WriteLine(second.GetCost());\nConsole.WriteLine(first.Describe());`)}`,
    p: [['What is the first line that is displayed?', EX(c), 'Uses the cost from Parcel', `Adds 5: ${c}`], ['What is the second line that is displayed?', EX(d), String(d)], ['What is the third line that is displayed?', PICK(r, [`FRAGILE K${w} to ${t0}, ${w} kg`, `K${w} to ${t0}, ${w} kg`, `FRAGILE K${w}`, `FRAGILE FRAGILE K${w} to ${t0}, ${w} kg`]), `FRAGILE K${w} to ${t0}, ${w} kg`]],
    h: ['The variable first holds a FragileParcel object.', 'base.GetCost() runs the version in Parcel.', 'The overriding method Describe puts a word in front.'], s: [`$3 + 2 \\times ${w} = ${3 + 2 * w}$, and $${3 + 2 * w} + 5 = ${c}$.`, `$3 + 2 \\times ${v} = ${d}$.`], m: 'Using the version in Parcel because the variable has the type Parcel. The type of the object decides.',
    run: { body: `Parcel first = new FragileParcel("K${w}", "${t0}", ${w});\nParcel second = new Parcel("M${v}", "York", ${v});\nConsole.WriteLine(first.GetCost());\nConsole.WriteLine(second.GetCost());\nConsole.WriteLine(first.Describe());`, out: `${c}\n${d}\nFRAGILE K${w} to ${t0}, ${w} kg` }, ok: ([a, b, x]) => (a - 8) / 2 === w && (b - 3) / 2 === v && x === ['FRAGILE', `K${w}`, 'to', `${t0},`, w, 'kg'].join(' ') };
});
ask('4.1.1.6', 'names', 1, 'Parcel Depot: identifiers', 'Look at the whole program.', [['Write the identifier of a subclass.', 'FragileParcel'], ['Write the identifier of a method that is overridden.', 'GetCost or Describe'], ['Write the identifier of a class that works as a stack.', 'Van'], ['Write the identifier of a local variable in LoadVans that stores a Boolean value.', 'placed']], ['A subclass has a colon after its name.', 'Which class adds and removes items at the same end?', 'A local variable is declared inside the subroutine.'], 'Giving an attribute instead of a local variable.');
ask('4.2.1.4', 'circular', 3, 'Parcel Depot: why the queue is circular', `Look at the class WaitingLine.${show('public bool Join(', 'public Parcel Leave(')}`, [['Explain how the expression <code>(rear + 1) % places.Length</code> makes the queue circular.', 'It moves rear to the next place', 'After the last index, the remainder is 0, so rear goes back to the start of the array'], ['Explain one advantage of a circular queue over a linear queue in an array.', 'Places at the front that are empty can be used again', 'So the items do not need to be moved and the queue does not become full too early'], ['Explain why the class stores count as well as front and rear.', 'With front and rear only, a full queue and an empty queue would look the same']], ['Try the expression with a size of 6 and rear = 5.', 'What happens to a place after a parcel leaves?', 'Work out front and rear for an empty queue, and then for a full one.'], 'Saying that a circular queue can hold more items than its array. It cannot.');
ask('4.1.1.9', 'error', 3, 'Parcel Depot: input that causes an error', `Look at the subroutine MakeParcel.${show('private Parcel MakeParcel(')}`, [['The user types <code>P7,Leeds</code>. Explain what happens.', 'The array items has only two elements, so items[2] does not exist', 'The program stops with an exception (index out of range)'], ['The user types <code>P7,Leeds,heavy</code>. Explain what happens.', 'int.Parse cannot change “heavy” into an integer, so there is an exception (a format error)'], ['Explain how exception handling could keep the program running.', 'The code that can fail goes in a try block', 'The catch block displays a message, and the loop continues with the next input']], ['How many items does Split make?', 'What must a string look like for int.Parse to work?', 'Think about try and catch.'], 'Saying that the program “does not accept” the input. It stops with an error.');
ask('4.1.1.2', 'loop', 3, 'Parcel Depot: the loops in LoadVans', `Look at the subroutine LoadVans.${show('public int LoadVans(')}`, [['State the two situations in which the while loop ends.', 'The line is empty', 'The parcel at the front does not fit in any van'], ['Explain why the program uses Peek before Leave.', 'Peek looks at the parcel without removing it', 'If the parcel does not fit in any van, it must stay in the line'], ['Explain the purpose of <code>&amp;&amp; !placed</code> in the for loop.', 'It stops the loop when the parcel is in a van, so the same parcel is not loaded into two vans']], ['Read the condition of the while loop and think about when each half is false.', 'What would be lost if the parcel were removed first?', 'What would happen if both vans had space?'], 'Saying that the loop always runs once for each parcel in the line.');
ask('4.2.1.1', 'stack', 2, 'Parcel Depot: a van as a stack', `Look at the class Van.${show('public bool Load(', 'public Parcel Unload(')}`, [['Explain why a stack is a good model for the back of a van.', 'The last parcel that goes in is the first one that comes out (LIFO)'], ['What is the value of top when the van is empty?', '–1'], ['Unload does not remove the parcel from the array load. Explain why this does not cause a problem.', 'top is one less, so the old parcel is not counted or used', 'The next call of Load replaces it']], ['Which parcel can the driver reach first?', 'Look at the declaration of top.', 'Which elements of the array does GetWeight use?'], 'Saying that top is 0 for an empty van. That would mean one parcel.');

// ---------- Section D
const D0 = 'Depot d = new Depot(); ', add = (...a) => a.map(x => `d.AddParcel("${x}"); `).join('');
task('4.1.1.9', 'check', 3, 'Parcel Depot: checking the input', '<p>Change the program so that wrong details do not cause an error. The details of a parcel are correct if:</p><ul><li>there are three or four items</li><li>the code and the town are not empty</li><li>the weight is an integer from 1 to 30</li><li>the fourth item, if there is one, is F.</li></ul><p>AddParcel must return false, and add nothing, if the details are not correct.</p>', [{ add: 'private Parcel MakeParcel(', code: "private bool IsCorrect(string details)\n{\n    string[] items = details.Split(',');\n    if (items.Length < 3 || items.Length > 4)\n    {\n        return false;\n    }\n    if (items[0] == \"\" || items[1] == \"\")\n    {\n        return false;\n    }\n    int weight;\n    if (!int.TryParse(items[2], out weight) || weight < 1 || weight > 30)\n    {\n        return false;\n    }\n    return items.Length == 3 || items[3] == \"F\";\n}" }, { swap: 'public bool AddParcel(', code: 'public bool AddParcel(string details)\n{\n    if (!IsCorrect(details))\n    {\n        return false;\n    }\n    return line.Join(MakeParcel(details));\n}' }],
  ['Splits the details and tests the number of items before using them', 'Tests that the code and the town are not empty', 'Deals with a weight that is not an integer (TryParse, or try and catch)', 'Tests that the weight is from 1 to 30', 'Tests the fourth item only when it exists', 'AddParcel returns false for wrong details', 'Correct details still work'], ['Do the tests in a new subroutine that returns a Boolean value.', 'int.TryParse returns false when the string is not an integer.', 'Test the number of items first. Then items[2] is safe to use.'], ['The order of the tests matters. The number of items is tested first, so the array is never used with a bad index.'], 'Testing items[3] when there are only three items.',
  [[`${D0}bool a = d.AddParcel("P1,Leeds,4"); bool b = d.AddParcel("P2,Leeds,30,F");`, 'a && b && d.GetWaiting() == 2'], [`${D0}bool a = d.AddParcel("P1,Leeds") || d.AddParcel("P1,Leeds,heavy") || d.AddParcel("P1,Leeds,0") || d.AddParcel("P1,Leeds,31") || d.AddParcel(",Leeds,4") || d.AddParcel("P1,,4") || d.AddParcel("P1,Leeds,4,X") || d.AddParcel("P1,Leeds,4,F,F") || d.AddParcel("") || d.AddParcel("P1,Leeds,-2");`, '!a && d.GetWaiting() == 0']]);
task('4.2.2.1', 'express', 4, 'Parcel Depot: express parcels', '<p>Add a class ExpressParcel, for parcels with the letter E as the fourth item. The cost of an express parcel is double the cost of a normal parcel with the same weight. Its description starts with the word EXPRESS and a space.</p><p>Change Join so that an express parcel goes in front of all the parcels that are not express, but behind the express parcels that are already in the line.</p>', [{ add: 'class FragileParcel : Parcel', code: 'class ExpressParcel : Parcel\n{\n    public ExpressParcel(string parcelCode, string parcelTown, int parcelWeight) : base(parcelCode, parcelTown, parcelWeight)\n    {\n    }\n\n    public override int GetCost()\n    {\n        return 2 * base.GetCost();\n    }\n\n    public override string Describe()\n    {\n        return "EXPRESS " + base.Describe();\n    }\n}' }, { swap: 'public bool Join(', code: 'public bool Join(Parcel parcel)\n{\n    if (count == places.Length)\n    {\n        return false;\n    }\n    rear = (rear + 1) % places.Length;\n    int position = rear;\n    if (parcel is ExpressParcel)\n    {\n        int before = (position + places.Length - 1) % places.Length;\n        while (position != front && !(places[before] is ExpressParcel))\n        {\n            places[position] = places[before];\n            position = before;\n            before = (position + places.Length - 1) % places.Length;\n        }\n    }\n    places[position] = parcel;\n    count++;\n    return true;\n}' }, { line: 'return new Parcel(items[0], items[1], weight);', to: 'if (items.Length == 4 && items[3] == "E")\n{\n    return new ExpressParcel(items[0], items[1], weight);\n}\nreturn new Parcel(items[0], items[1], weight);' }],
  ['Makes ExpressParcel inherit from Parcel, with a constructor that uses base', 'Overrides GetCost and doubles the normal cost', 'Overrides Describe correctly', 'MakeParcel makes an ExpressParcel for the letter E', 'Join still returns false when the line is full', 'Tests whether the new parcel is express', 'Moves other parcels back by one place', 'Stops when it finds an express parcel', 'Stops at the front of the queue', 'Uses the circular array correctly when positions go past 0', 'Changes rear and count correctly, and normal parcels still join at the back'], ['Use FragileParcel as a model for the new class.', 'Start at the back and move each normal parcel one place back until you find the correct place.', 'The place before position p is (p + size – 1) % size.'], ['The new parcel starts at the rear. While the parcel in front of it is not express, that parcel moves back one place.', 'The loop also ends at front, so it never moves parcels that are not in the queue.'], 'Using position – 1 without the remainder. This gives –1 at the start of the array.',
  [['WaitingLine q = new WaitingLine(4); q.Join(new Parcel("A", "York", 1)); q.Join(new Parcel("B", "York", 1)); q.Leave(); q.Leave(); q.Join(new Parcel("C", "York", 1)); q.Join(new Parcel("D", "York", 1)); q.Join(new ExpressParcel("E", "York", 1)); q.Join(new ExpressParcel("F", "York", 1)); bool full = !q.Join(new ExpressParcel("G", "York", 1)); string s = ""; while (q.GetCount() > 0) s += q.Leave().GetCode();', 'full && s == "EFCD"'], ['Parcel p = new ExpressParcel("A", "York", 4);', 'p.GetCost() == 22 && p.Describe() == "EXPRESS A to York, 4 kg"'], ['WaitingLine q = new WaitingLine(3); q.Join(new ExpressParcel("A", "York", 1)); q.Join(new Parcel("B", "York", 1)); q.Join(new Parcel("C", "York", 1)); string s = ""; while (q.GetCount() > 0) s += q.Leave().GetCode();', 's == "ABC"']],
  ['A van has a limit of 20 kg. These parcels are added and then loaded: <code>A1,York,3</code>, <code>A2,Hull,5,E</code>, <code>A3,Bath,2</code>, <code>A4,York,4,E</code>. Write the codes in the order in which they are loaded.', TXT('A2A4A1A3', { like: 'A1, A2, A3, A4' }), 'A2, A4, A1, A3', `${D0}d.AddVan(20); ${add('A1,York,3', 'A2,Hull,5,E', 'A3,Bath,2', 'A4,York,4,E')}d.LoadVans(); string s = ""; for (int i = 0; i < 4; i++) s = d.GetVan(0).Unload().GetCode() + s;`, 's']);
task('4.2.3.1', 'find', 3, 'Parcel Depot: finding a parcel in a van', '<p>Add a public subroutine CountAbove to the class Van. It takes the code of a parcel. It returns the number of parcels that must be unloaded before this parcel can be reached. If the parcel is not in the van, it returns –1.</p><p>The van must be the same after the call.</p>', [{ add: 'public Parcel Unload()', code: 'public int CountAbove(string wanted)\n{\n    for (int i = top; i >= 0; i--)\n    {\n        if (load[i].GetCode() == wanted)\n        {\n            return top - i;\n        }\n    }\n    return -1;\n}' }],
  ['The subroutine has a string parameter and returns an integer', 'Looks only at the positions from 0 to top', 'Compares the code of each parcel with the code that is wanted', 'Returns the number of parcels above it, such as top – i', 'Returns –1 only after every parcel has been tested', 'Does not change top or the array'], ['The parcel at position top can be reached at once. The answer for it is 0.', 'Start at top and go down.', 'Where must the line return -1 go?'], ['The loop starts at the top of the stack, so a parcel at position i has top – i parcels above it.'], 'Testing old parcels above top, which are not in the van any more.',
  [['Van v = new Van(50); v.Load(new Parcel("A", "York", 1)); v.Load(new Parcel("B", "York", 1)); v.Load(new Parcel("C", "York", 1));', 'v.CountAbove("C") == 0 && v.CountAbove("A") == 2 && v.CountAbove("Z") == -1 && v.GetCount() == 3'], ['Van v = new Van(50); v.Load(new Parcel("A", "York", 1)); v.Load(new Parcel("B", "York", 1)); v.Unload();', 'v.CountAbove("B") == -1 && v.CountAbove("A") == 0'], ['Van v = new Van(50);', 'v.CountAbove("A") == -1']]);
task('4.2.7.1', 'towns', 3, 'Parcel Depot: costs for each town', '<p>Add a public subroutine CostByTown to the class Van. It returns a dictionary. Each key is the name of a town, and each value is the total cost of all the parcels in the van for that town.</p>', [{ add: 'public Parcel Unload()', code: 'public Dictionary<string, int> CostByTown()\n{\n    Dictionary<string, int> costs = new Dictionary<string, int>();\n    for (int i = 0; i <= top; i++)\n    {\n        string town = load[i].GetTown();\n        if (!costs.ContainsKey(town))\n        {\n            costs.Add(town, 0);\n        }\n        costs[town] = costs[town] + load[i].GetCost();\n    }\n    return costs;\n}' }],
  ['Makes an empty dictionary with string keys and integer values', 'Loops through the parcels from 0 to top', 'Gets the town and the cost of each parcel with its methods', 'Adds a new key when the town is not in the dictionary', 'Adds the cost to the existing value when the town is already there', 'Returns the dictionary after the loop'], ['The type is Dictionary&lt;string, int&gt;.', 'What must you test before you use costs[town] for the first time?', 'GetCost gives the correct cost for fragile parcels too.'], ['A town gets the value 0 when it is seen for the first time. The cost of the parcel is then added for every parcel.'], 'Using costs[town] before the key has been added. This causes an exception.',
  [['Van v = new Van(50); v.Load(new Parcel("A", "York", 1)); v.Load(new FragileParcel("B", "Hull", 2)); v.Load(new Parcel("C", "York", 3)); var c = v.CostByTown();', 'c.Count == 2 && c["York"] == 14 && c["Hull"] == 12'], ['Van v = new Van(50);', 'v.CostByTown().Count == 0']],
  ['Test your program with a van that holds <code>A1,Bath,4</code>, <code>A2,Truro,6</code> and <code>A3,Bath,1,F</code>. What is the total cost for Bath?', EX(21), '21', `${D0}d.AddVan(30); ${add('A1,Bath,4', 'A2,Truro,6', 'A3,Bath,1,F')}d.LoadVans();`, 'd.GetVan(0).CostByTown()["Bath"]']);
task('4.1.1.10', 'best', 4, 'Parcel Depot: choosing the best van', '<p>At present, LoadVans puts a parcel in the first van that has space. Change the program so that it uses the van that has the least spare weight, but can still take the parcel. If two vans have the same spare weight, it uses the one with the lower number.</p><p>The spare weight of a van is its limit minus the total weight of its load.</p>', [{ add: 'public int GetWeight()\n    {\n        int total', code: 'public int GetSpare()\n{\n    return limit - GetWeight();\n}\n\npublic bool CanTake(Parcel parcel)\n{\n    return top < MostParcels - 1 && parcel.GetWeight() <= GetSpare();\n}' }, { swap: 'public int LoadVans()', code: 'private Van FindBestVan(Parcel parcel)\n{\n    Van best = null;\n    foreach (Van van in vans)\n    {\n        if (van.CanTake(parcel) && (best == null || van.GetSpare() < best.GetSpare()))\n        {\n            best = van;\n        }\n    }\n    return best;\n}\n\npublic int LoadVans()\n{\n    int loaded = 0;\n    bool placed = true;\n    while (line.GetCount() > 0 && placed)\n    {\n        Van best = FindBestVan(line.Peek());\n        placed = best != null;\n        if (placed)\n        {\n            best.Load(line.Leave());\n            loaded++;\n        }\n    }\n    return loaded;\n}' }],
  ['Finds the spare weight of a van (limit minus the weight of the load)', 'Makes this value available to the class Depot', 'Tests whether a van can take the parcel without loading it', 'Tests the number of parcels as well as the weight', 'Looks at every van', 'Keeps the best van so far and compares the others with it', 'Uses the lower number when two vans are equal', 'Loads the parcel into the best van only', 'Stops when no van can take the parcel at the front, and the parcel stays in the line'], ['limit is private in Van. Which new methods does Depot need?', 'This is the same as finding the smallest value in a list, with a condition.', 'What value shows that no van has been found yet?'], ['FindBestVan is a search for a minimum. The value null shows that no van can take the parcel.', 'The comparison uses <, not <=, so the first of two equal vans is kept.'], 'Forgetting that a van can also be full because it already has four parcels.',
  [[`${D0}d.AddVan(20); d.AddVan(12); ${add('A,York,10', 'B,York,3', 'C,York,9')}int n = d.LoadVans();`, 'n == 3 && d.GetVan(1).GetWeight() == 10 && d.GetVan(0).GetWeight() == 12'], [`${D0}d.AddVan(10); d.AddVan(10); ${add('A,York,2')}d.LoadVans();`, 'd.GetVan(0).GetCount() == 1 && d.GetVan(1).GetCount() == 0'], [`${D0}d.AddVan(10); d.AddVan(30); ${add('A,York,1', 'B,York,1', 'C,York,1', 'D,York,1', 'E,York,1', 'F,York,31')}int n = d.LoadVans();`, 'n == 5 && d.GetVan(0).GetCount() == 4 && d.GetVan(1).GetCount() == 1 && d.GetWaiting() == 1']],
  ['Test your program with vans that have limits of 20 and 12, and parcels that weigh 5, 8, 7 and 12 kg, in this order. What is the total weight in van 0 after LoadVans?', EX(20), '20 (van 1 takes the 5 kg and 7 kg parcels)', `${D0}d.AddVan(20); d.AddVan(12); ${add('A,York,5', 'B,York,8', 'C,York,7', 'D,York,12')}d.LoadVans();`, 'd.GetVan(0).GetWeight()']);
task('4.3.5.1', 'route', 4, 'Parcel Depot: sorting a van for its route', '<p>A van visits towns in a fixed order. Add a public subroutine Arrange to the class Van. It takes an array of town names, in the order of the route. It sorts the parcels in the van so that parcels for the first town are at the top of the stack, and parcels for the last town are at the bottom.</p><p>You can assume that the route includes every town that is needed. Do not use a built-in sort.</p>', [{ add: 'public Parcel Unload()', code: 'public void Arrange(string[] route)\n{\n    bool swapped = true;\n    while (swapped)\n    {\n        swapped = false;\n        for (int i = 0; i < top; i++)\n        {\n            int first = Array.IndexOf(route, load[i].GetTown());\n            int second = Array.IndexOf(route, load[i + 1].GetTown());\n            if (first < second)\n            {\n                Parcel temp = load[i];\n                load[i] = load[i + 1];\n                load[i + 1] = temp;\n                swapped = true;\n            }\n        }\n    }\n}' }],
  ['The subroutine has a string array as a parameter', 'Finds the position of a town in the route', 'Uses a sorting method that works for any order (such as bubble sort or insertion sort)', 'Compares neighbours, or a parcel with the sorted part, by their positions in the route', 'Puts later towns at lower positions in the stack', 'Swaps or moves whole parcels without losing one', 'Uses only the positions from 0 to top', 'The sort stops correctly'], ['Turn each town into a number: its position in the route.', 'The top of the stack is the end of the array, so the numbers must be in descending order.', 'A bubble sort needs a temporary variable for the swap.'], ['The key for the sort is the position of the town in the route. The first town has the smallest number and must be at the top, so the array is sorted into descending order.'], 'Sorting in ascending order. The first town would then be at the bottom of the van.',
  [['Van v = new Van(50); v.Load(new Parcel("A", "York", 1)); v.Load(new Parcel("B", "Hull", 1)); v.Load(new Parcel("C", "Bath", 1)); v.Load(new Parcel("D", "York", 1)); v.Arrange(new string[] { "York", "Bath", "Hull" }); string s = ""; while (v.GetCount() > 0) s += v.Unload().GetTown()[0];', 's == "YYBH"'], ['Van v = new Van(50); v.Arrange(new string[] { "York" });', 'v.GetCount() == 0'], ['Van v = new Van(50); v.Load(new Parcel("A", "York", 1)); v.Load(new Parcel("B", "Hull", 1)); v.Unload(); v.Arrange(new string[] { "Hull", "York" });', 'v.GetCount() == 1 && v.Unload().GetCode() == "A"']]);
export default P.done();
