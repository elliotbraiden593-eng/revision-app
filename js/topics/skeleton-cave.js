// Skeleton program 3: Cave Explorer. Original program for Computer Science Paper 1 practice.
import { EX, PICK, TXT, code } from '../core/kit.js';
import { tbl } from '../core/draw.js';
import { skeleton } from './skeleton-kit.js';
const P = skeleton('cave', 'Cave Explorer', 'A player explores the rooms of a cave. The user types GO and a letter (N, E, S or W) to move, TAKE to pick up the item in the room, and ITEMS to see what the player has.', String.raw`
using System;
using System.Collections.Generic;

class Room
{
    protected string name;
    protected string item;
    private Dictionary<char, Room> exits = new Dictionary<char, Room>();

    public Room(string roomName, string roomItem)
    {
        name = roomName;
        item = roomItem;
    }

    public string GetName()
    {
        return name;
    }

    public void AddExit(char direction, Room room)
    {
        exits[direction] = room;
    }

    public Room GetExit(char direction)
    {
        if (exits.ContainsKey(direction))
        {
            return exits[direction];
        }
        return null;
    }

    public string RemoveItem()
    {
        string found = item;
        item = "";
        return found;
    }

    public virtual bool CanEnter(Player player)
    {
        return true;
    }

    public virtual int GetDanger(Player player)
    {
        return 0;
    }
}

class LockedRoom : Room
{
    private string key;

    public LockedRoom(string roomName, string roomItem, string roomKey) : base(roomName, roomItem)
    {
        key = roomKey;
    }

    public override bool CanEnter(Player player)
    {
        return player.Has(key);
    }
}

class DarkRoom : Room
{
    public DarkRoom(string roomName, string roomItem) : base(roomName, roomItem)
    {
    }

    public override int GetDanger(Player player)
    {
        if (player.Has("lamp"))
        {
            return 0;
        }
        return 2;
    }
}

class Player
{
    private int health = 5;
    private List<string> items = new List<string>();
    private Room place;

    public Player(Room start)
    {
        place = start;
    }

    public int GetHealth()
    {
        return health;
    }

    public Room GetPlace()
    {
        return place;
    }

    public bool Has(string item)
    {
        return items.Contains(item);
    }

    public void AddItem(string item)
    {
        items.Add(item);
    }

    public string ListItems()
    {
        return string.Join(", ", items);
    }

    public void Enter(Room room)
    {
        place = room;
        health = health - room.GetDanger(this);
    }
}

class Cave
{
    private const string Directions = "NESW";
    private Dictionary<string, Room> rooms = new Dictionary<string, Room>();
    private Player player;

    public Cave(string[] roomLines, string[] linkLines)
    {
        foreach (string line in roomLines)
        {
            string[] parts = line.Split(',');
            rooms.Add(parts[0], MakeRoom(parts));
        }
        foreach (string line in linkLines)
        {
            string[] parts = line.Split(',');
            char direction = parts[1][0];
            rooms[parts[0]].AddExit(direction, rooms[parts[2]]);
            rooms[parts[2]].AddExit(Opposite(direction), rooms[parts[0]]);
        }
        player = new Player(rooms[roomLines[0].Split(',')[0]]);
    }

    private Room MakeRoom(string[] parts)
    {
        switch (parts[1])
        {
            case "LOCKED": return new LockedRoom(parts[0], parts[2], parts[3]);
            case "DARK": return new DarkRoom(parts[0], parts[2]);
            default: return new Room(parts[0], parts[2]);
        }
    }

    private char Opposite(char direction)
    {
        return Directions[(Directions.IndexOf(direction) + 2) % 4];
    }

    public Player GetPlayer()
    {
        return player;
    }

    private string Go(char direction)
    {
        Room next = player.GetPlace().GetExit(direction);
        if (next == null)
        {
            return "There is no exit";
        }
        if (!next.CanEnter(player))
        {
            return "The room is locked";
        }
        player.Enter(next);
        return "You are in the " + next.GetName();
    }

    private string Take()
    {
        string item = player.GetPlace().RemoveItem();
        if (item == "")
        {
            return "There is nothing here";
        }
        player.AddItem(item);
        return "You have the " + item;
    }

    public string Obey(string command)
    {
        string[] words = command.Split(' ');
        switch (words[0])
        {
            case "GO": return Go(words[1][0]);
            case "TAKE": return Take();
            case "ITEMS": return player.ListItems();
            default: return "I do not understand";
        }
    }
}

class Program
{
    public static readonly string[] RoomLines = { "Hall,ROOM,", "Tunnel,DARK,key", "Store,ROOM,lamp", "Lake,ROOM,boat", "Vault,LOCKED,crown,key", "Shaft,DARK," };
    public static readonly string[] LinkLines = { "Hall,E,Tunnel", "Hall,S,Store", "Tunnel,E,Vault", "Store,E,Lake", "Tunnel,S,Lake", "Lake,E,Shaft", "Shaft,N,Vault" };

    static void Main()
    {
        Cave cave = new Cave(RoomLines, LinkLines);
        string command = "";
        Console.WriteLine("You are in the Hall");
        while (command != "QUIT" && cave.GetPlayer().GetHealth() > 0)
        {
            Console.Write($"Health {cave.GetPlayer().GetHealth()}. What now? ");
            command = Console.ReadLine();
            if (command != "QUIT")
            {
                Console.WriteLine(cave.Obey(command));
            }
        }
    }
}
`);
const { task, ask, trace, show } = P, NEW = 'Cave c = new Cave(Program.RoomLines, Program.LinkLines); ';

// ---------- Section C
const MAP = { Hall: { E: 'Tunnel', S: 'Store' }, Tunnel: { W: 'Hall', E: 'Vault', S: 'Lake' }, Store: { N: 'Hall', E: 'Lake' }, Lake: { W: 'Store', N: 'Tunnel', E: 'Shaft' }, Shaft: { W: 'Lake', N: 'Vault' }, Vault: { W: 'Tunnel', S: 'Shaft' } }, ITEM = { Tunnel: 'key', Store: 'lamp', Lake: 'boat', Vault: 'crown' }, map = tbl([['Room', 'Type', 'Item', 'Exits'], ...Object.keys(MAP).map(k => [k, { Tunnel: 'Dark', Shaft: 'Dark', Vault: 'Locked (key)' }[k] || 'Normal', ITEM[k] || 'none', Object.entries(MAP[k]).map(([a, b]) => `${a}: ${b}`).join(', ')])]);
trace('4.1.2.3', 'walk', 3, 'Cave Explorer: following commands', r => {
  let at = 'Hall', hp = 5; const has = [], left = { ...ITEM }, H = [], cmds = []; for (let i = 0; i < 7; i++) { const c = left[at] && r.chance(.7) ? 'TAKE' : `GO ${r.pick([...'NESW'])}`; let out; if (c === 'TAKE') { out = `You have the ${left[at]}`; has.push(left[at]); delete left[at]; } else { const n = MAP[at][c[3]]; if (!n) out = 'There is no exit'; else if (n === 'Vault' && !has.includes('key')) out = 'The room is locked'; else { at = n; if ((n === 'Tunnel' || n === 'Shaft') && !has.includes('lamp')) hp -= 2; out = `You are in the ${n}`; } } cmds.push(c); H.push([c, out, hp]); } const no = H.filter(x => /no exit|locked/.test(x[1])).length; if (no !== 1 || hp < 1 || hp > 3 || has.length < 1 || new Set(H.map(x => x[1])).size < 6) return null; const k = r.int(2, 6), body = `Cave cave = new Cave(Program.RoomLines, Program.LinkLines);\n${cmds.map(c => `Console.WriteLine(cave.Obey("${c}"));`).join('\n')}`;
  return { q: `This table shows the cave that the program makes.${map}This code is run.${code(body)}`, p: [[`What does line ${k + 1} of the output say?`, TXT(H[k][1], { like: 'You are in the Hall' }), H[k][1]], ['In which room is the player at the end?', PICK(r, [at, ...r.sample(Object.keys(MAP).filter(x => x !== at), 3)]), 'Follows the exits correctly', at], ['What is the health of the player at the end?', EX(hp), 'Dark rooms take 2 only when the player has no lamp', String(hp)], ['How many items does the player have at the end?', EX(has.length), String(has.length)]],
    h: ['Write the room, the health and the items after each command.', 'GetDanger looks at the items that the player has at that moment.', 'One command does not move the player.'], s: [tbl([['Command', 'Output', 'Health'], ...H])], m: 'Taking away health every time. A lamp makes dark rooms safe.',
    run: { body: `${body}\nConsole.WriteLine(cave.GetPlayer().GetPlace().GetName());\nConsole.WriteLine(cave.GetPlayer().GetHealth());\nConsole.WriteLine(cave.GetPlayer().ListItems());`, out: [...H.map(x => x[1]), at, hp, has.join(', ')].join('\n') },
    ok: ([a, b, c, d]) => { const pos = { Hall: [0, 0], Tunnel: [0, 1], Vault: [0, 2], Store: [1, 0], Lake: [1, 1], Shaft: [1, 2] }, V = { N: [-1, 0], S: [1, 0], E: [0, 1], W: [0, -1] }; let p = [0, 0], h = 5, n = 0; const O = [], bag = {}; for (const x of cmds) { const nm = q => Object.keys(pos).find(z => pos[z][0] === q[0] && pos[z][1] === q[1]); if (x === 'TAKE') { const w = ITEM[nm(p)]; bag[w] = 1; n++; O.push(`You have the ${w}`); continue; } const v = V[x.slice(-1)], y = nm([p[0] + v[0], p[1] + v[1]]); if (!y) O.push('There is no exit'); else if (y === 'Vault' && !bag.key) O.push('The room is locked'); else { p = pos[y]; if ((y === 'Tunnel' || y === 'Shaft') && !bag.lamp) h -= 2; O.push(`You are in the ${y}`); } } return a === O[k] && pos[b][0] === p[0] && pos[b][1] === p[1] && c === h && d === n; } };
});
trace('4.1.1.7', 'opposite', 2, 'Cave Explorer: opposite directions', r => {
  const d = r.pick([...'NESW']), S = 'NESW', i = S.indexOf(d), o = S[(i + 2) % 4], nm = { N: 'north', E: 'east', S: 'south', W: 'west' }; return { q: `Look at the subroutine Opposite.${show('private char Opposite(')}It is called with the character <code>${d}</code>.`, p: [[`What does <code>Directions.IndexOf('${d}')</code> return?`, EX(i), String(i)], ['What is the index used in the square brackets?', EX((i + 2) % 4), `$(${i} + 2)$ MOD $4$`, String((i + 2) % 4)], ['Which character does the subroutine return?', PICK(r, [o, ...[...S].filter(x => x !== o)]), o]],
    h: ['Positions in a string start at 0.', 'Add 2, then find the remainder after dividing by 4.', 'The opposite direction is two places further round.'], s: [`${d} is at position ${i}. The index is ${(i + 2) % 4}, so the result is ${o}.`, `So the way back after going ${nm[d]} is ${nm[o]}.`], m: 'Counting positions from 1.', run: { body: `string Directions = "NESW";\nConsole.WriteLine(Directions.IndexOf('${d}'));\nConsole.WriteLine((Directions.IndexOf('${d}') + 2) % 4);\nConsole.WriteLine(Directions[(Directions.IndexOf('${d}') + 2) % 4]);`, out: `${i}\n${(i + 2) % 4}\n${o}` }, ok: ([a, b, c]) => S[a] === d && Math.abs(a - b) === 2 && S[b] === c };
}, { few: 1 });
ask('4.1.1.6', 'names', 1, 'Cave Explorer: identifiers', 'Look at the whole program.', [['Write the identifier of a constant.', 'Directions'], ['Write the identifier of a method that LockedRoom overrides.', 'CanEnter'], ['Write the identifier of an attribute that is a list.', 'items'], ['Write the identifier of a subroutine that returns a Room object.', 'GetExit, GetPlace or MakeRoom']], ['A constant is declared with the word const.', 'Look for the word override.', 'The return type comes before the name of the subroutine.'], 'Giving the name of a class when a method is needed.');
ask('4.3.1.1', 'graph', 3, 'Cave Explorer: the cave as a graph', `Look at the constructor of the class Cave.${show('public Cave(')}`, [['The cave can be described as a graph. What do the vertices and the edges represent?', 'The vertices are the rooms', 'The edges are the links (exits) between rooms'], ['Is this graph directed or undirected? Use the program to explain your answer.', 'Undirected', 'Each link adds an exit in both rooms, in opposite directions'], ['Is the representation in the program more like an adjacency list or an adjacency matrix? Explain your answer.', 'An adjacency list, because each room stores only the exits that it has']], ['What can the player move between?', 'How many calls of AddExit are there for each link?', 'Does a room store anything about rooms that it is not connected to?'], 'Saying that the graph is directed because N, E, S and W are directions.');
ask('4.2.7.1', 'dict', 3, 'Cave Explorer: dictionaries', `Look at the subroutine GetExit and at the constructor of Cave.${show('public Room GetExit(')}`, [['The attribute rooms is a dictionary. What is the key and what is the value?', 'The key is the name of a room', 'The value is the Room object'], ['Explain why GetExit tests ContainsKey first.', 'Reading a key that is not in the dictionary causes an exception', 'So the subroutine returns null when there is no exit'], ['Explain why a dictionary is faster than a list for finding a room by its name.', 'A dictionary uses a hash of the key to find the item, so it does not need to look at every room']], ['Look at the types in the declaration of rooms.', 'What does Go do when GetExit returns null?', 'How would you find a name in a list?'], 'Mixing up the key and the value.');
ask('4.1.2.2', 'classes', 3, 'Cave Explorer: classes that work together', `Look at the classes Room, DarkRoom and Player.${show('public void Enter(Room room)')}`, [['Explain what <code>this</code> means in the subroutine Enter.', 'It is the Player object whose method is running', 'It is passed so that the room can ask which items the player has'], ['The parameter room can refer to a DarkRoom object. Explain what happens when GetDanger is called on it.', 'The version in DarkRoom runs, because it overrides the version in Room', 'It returns 0 if the player has a lamp, and 2 if not'], ['Explain the advantage of making health private.', 'Other classes cannot change it directly, so it changes only in the correct way through Enter']], ['Which object calls GetDanger?', 'The class of the object decides which version of a method runs.', 'Which subroutines could put a wrong value in a public attribute?'], 'Saying that this means the class Player. It means one object of that class.');
ask('4.1.1.9', 'input', 3, 'Cave Explorer: input that causes an error', `Look at the subroutine Obey.${show('public string Obey(')}`, [['The user types <code>GO</code> and nothing else. Explain what happens.', 'words has only one element, so words[1] does not exist', 'The program stops with an exception (index out of range)'], ['The user types <code>go E</code>. What message is displayed, and why?', '“I do not understand”', 'C# treats capital letters and small letters as different characters'], ['State one change that would make the program accept <code>go E</code>.', 'Use ToUpper on the command before it is split']], ['How many items does Split make from “GO”?', 'Compare “go” with “GO” one character at a time.', 'Look for a string method that changes the case.'], 'Saying that the first input shows the message “I do not understand”.');

// ---------- Section D
const all = (...a) => a.map(x => `c.Obey("${x}"); `).join('');
task('4.2.3.1', 'back', 4, 'Cave Explorer: going back', '<p>Add a command BACK. It takes the player to the room that they were in before. If BACK is used again, the player goes back one more room, and so on until the start. The player always returns to a room in the same way as with GO, so a dark room can take away health again.</p><p>If there is no earlier room, the message is <code>You cannot go back</code>. Use a stack.</p>', [{ line: 'private Player player;', to: 'private Player player;\nprivate Stack<Room> history = new Stack<Room>();' }, { line: 'player.Enter(next);', to: 'history.Push(player.GetPlace());\nplayer.Enter(next);' }, { add: 'private string Take()', code: 'private string Back()\n{\n    if (history.Count == 0)\n    {\n        return "You cannot go back";\n    }\n    Room previous = history.Pop();\n    player.Enter(previous);\n    return "You are in the " + previous.GetName();\n}' }, { line: 'case "TAKE": return Take();', to: 'case "TAKE": return Take();\ncase "BACK": return Back();' }],
  ['Declares a stack of rooms as an attribute of Cave', 'Creates the stack before it is used', 'Pushes the present room before the player moves', 'Pushes only when the move works', 'Adds BACK to Obey', 'Tests for an empty stack and returns the correct message', 'Pops the last room and makes the player enter it', 'Does not push again during BACK, and returns the name of the room'], ['Which data structure gives the most recent item first?', 'Look for the line in Go where the move is certain to work.', 'If BACK also pushed the room, what would two BACK commands do?'], ['Each successful move pushes the old room. BACK pops one room, so repeated BACK commands follow the route in reverse.'], 'Storing only one earlier room. The second BACK then goes to the wrong place.',
  [[`${NEW}${all('GO S', 'GO E', 'GO N')}string a = c.Obey("BACK"); string b = c.Obey("BACK"); string e = c.Obey("BACK"); string f = c.Obey("BACK");`, 'a == "You are in the Lake" && b == "You are in the Store" && e == "You are in the Hall" && f == "You cannot go back"'], [`${NEW}${all('GO N')}string a = c.Obey("BACK");`, 'a == "You cannot go back"'], [`${NEW}${all('GO E', 'GO E')}string a = c.Obey("BACK");`, 'a == "You are in the Hall"']],
  ['Test your program with the commands <code>GO E</code>, <code>GO S</code> and <code>BACK</code>. What is the health of the player now?', EX(1), '1 (the player enters the dark Tunnel twice without a lamp)', `${NEW}${all('GO E', 'GO S', 'BACK')}`, 'c.GetPlayer().GetHealth()']);
task('4.1.1.10', 'drop', 3, 'Cave Explorer: dropping an item', '<p>Add a command DROP, which is followed by the name of an item. For example, <code>DROP lamp</code>. The item goes from the player to the room, so that it can be taken again. A room can hold only one item.</p><ul><li>If the player does not have the item, the message is <code>You do not have that</code>.</li><li>If the room already has an item, the message is <code>There is no space here</code>.</li><li>If it works, the message is <code>You dropped the lamp</code>, with the name of the item.</li></ul>', [{ add: 'public string RemoveItem()', code: 'public bool PutItem(string newItem)\n{\n    if (item != "")\n    {\n        return false;\n    }\n    item = newItem;\n    return true;\n}' }, { add: 'public void AddItem(string item)', code: 'public void LoseItem(string item)\n{\n    items.Remove(item);\n}' }, { add: 'private string Take()', code: 'private string Drop(string item)\n{\n    if (!player.Has(item))\n    {\n        return "You do not have that";\n    }\n    if (!player.GetPlace().PutItem(item))\n    {\n        return "There is no space here";\n    }\n    player.LoseItem(item);\n    return "You dropped the " + item;\n}' }, { line: 'case "TAKE": return Take();', to: 'case "TAKE": return Take();\ncase "DROP": return Drop(words[1]);' }],
  ['Adds DROP to Obey and passes the second word', 'Tests whether the player has the item', 'Tests whether the room already has an item', 'Changes the item in the room with a new method in Room', 'Removes the item from the list with a new method in Player', 'Does not remove the item from the player when the room has no space', 'Returns the three correct messages'], ['item is protected in Room and items is private in Player. Each class needs a new method.', 'Do both tests before you change anything.', 'A room without an item stores an empty string.'], ['PutItem returns false when the room is not empty, so Drop can tell what happened. The item leaves the player only after it is in the room.'], 'Removing the item from the player first. It is lost if the room has no space.',
  [[`${NEW}${all('GO S', 'TAKE')}string a = c.Obey("DROP lamp"); bool h = c.GetPlayer().Has("lamp"); string b = c.Obey("TAKE");`, 'a == "You dropped the lamp" && !h && b == "You have the lamp"'], [`${NEW}${all('GO S', 'TAKE', 'GO E')}string a = c.Obey("DROP lamp");`, 'a == "There is no space here" && c.GetPlayer().Has("lamp")'], [`${NEW}string a = c.Obey("DROP crown");`, 'a == "You do not have that"']]);
task('4.1.2.3', 'healing', 3, 'Cave Explorer: a room that heals', '<p>Add a class HealingRoom, which is a new kind of room. The word HEALING in the list of rooms makes a room of this kind. When the player enters it, 3 is added to their health. The health of a player can never be more than 5.</p><p>Each healing room works only once.</p>', [{ add: 'class DarkRoom : Room', code: 'class HealingRoom : Room\n{\n    private bool used = false;\n\n    public HealingRoom(string roomName, string roomItem) : base(roomName, roomItem)\n    {\n    }\n\n    public override int GetDanger(Player player)\n    {\n        if (used)\n        {\n            return 0;\n        }\n        used = true;\n        return -3;\n    }\n}' }, { line: 'private int health = 5;', to: 'private const int MostHealth = 5;\nprivate int health = MostHealth;' }, { line: 'health = health - room.GetDanger(this);', to: 'health = Math.Min(MostHealth, health - room.GetDanger(this));' }, { line: 'case "DARK": return new DarkRoom(parts[0], parts[2]);', to: 'case "DARK": return new DarkRoom(parts[0], parts[2]);\ncase "HEALING": return new HealingRoom(parts[0], parts[2]);' }],
  ['Makes a class HealingRoom that inherits from Room', 'Has a constructor that passes the name and the item to base', 'Changes the health by 3 when the player enters', 'Stores whether the room has been used, as a private attribute of the room', 'Gives no more health after the first time', 'Stops the health from going above 5', 'Adds HEALING to MakeRoom'], ['Which method already changes the health when a player enters a room?', 'What would a negative danger do?', 'Math.Min gives the smaller of two values.'], ['A danger of –3 adds 3 to the health. Math.Min makes sure that the result is not more than 5.'], 'Changing the limit only in the new class. The health is private in Player, so the limit belongs there.',
  [['Cave c = new Cave(new string[] { "A,ROOM,", "B,DARK,", "C,HEALING," }, new string[] { "A,E,B", "B,E,C" }); c.Obey("GO E"); c.Obey("GO E");', 'c.GetPlayer().GetHealth() == 5'], ['Cave c = new Cave(new string[] { "A,ROOM,", "B,DARK,", "C,HEALING," }, new string[] { "A,E,B", "B,E,C" }); c.Obey("GO E"); c.Obey("GO W"); c.Obey("GO E"); c.Obey("GO E"); int a = c.GetPlayer().GetHealth(); c.Obey("GO W"); c.Obey("GO E");', 'a == 4 && c.GetPlayer().GetHealth() == 2']],
  ['Change the Lake in the list of rooms to a healing room. Test your program with <code>GO E</code>, <code>GO W</code>, <code>GO E</code> and <code>GO S</code>. What is the health of the player?', EX(4), '4 (5 – 2 – 2 + 3)', 'string[] r = (string[])Program.RoomLines.Clone(); r[3] = "Lake,HEALING,boat"; Cave c = new Cave(r, Program.LinkLines); c.Obey("GO E"); c.Obey("GO W"); c.Obey("GO E"); c.Obey("GO S");', 'c.GetPlayer().GetHealth()']);
task('4.3.1.1', 'moves', 4, 'Cave Explorer: the smallest number of moves', '<p>Add a public subroutine FewestMoves to the class Cave. It takes the name of a room. It returns the smallest number of moves from the room where the player is to that room. Ignore locks and dark rooms. It returns –1 if there is no route or if the room does not exist.</p><p>Use a breadth-first search. The player must not move.</p>', [{ add: 'public string Obey(', code: 'public int FewestMoves(string target)\n{\n    Dictionary<Room, int> moves = new Dictionary<Room, int>();\n    Queue<Room> waiting = new Queue<Room>();\n    Room start = player.GetPlace();\n    moves.Add(start, 0);\n    waiting.Enqueue(start);\n    while (waiting.Count > 0)\n    {\n        Room room = waiting.Dequeue();\n        if (room.GetName() == target)\n        {\n            return moves[room];\n        }\n        foreach (char direction in Directions)\n        {\n            Room next = room.GetExit(direction);\n            if (next != null && !moves.ContainsKey(next))\n            {\n                moves.Add(next, moves[room] + 1);\n                waiting.Enqueue(next);\n            }\n        }\n    }\n    return -1;\n}' }],
  ['The subroutine has a string parameter and returns an integer', 'Creates a queue and adds the room where the player is', 'Stores the number of moves for each room that has been found', 'The number of moves for the first room is 0', 'Loops while the queue is not empty', 'Removes the room at the front of the queue', 'Tests all four directions and ignores those without an exit', 'Ignores rooms that have already been found', 'Gives each new room one more move than the present room, and adds it to the queue', 'Returns the number of moves when the target is found', 'Returns –1 after the loop'], ['A breadth-first search looks at all rooms that are one move away, then two moves, and so on.', 'A dictionary can store the number of moves for each room. It also shows which rooms have been found.', 'GetExit returns null when there is no exit.'], ['The queue makes sure that rooms are used in order of their distance from the start. So the first time a room is found, the number of moves is the smallest possible.'], 'Marking a room as found when it leaves the queue instead of when it joins. Rooms can then be added more than once.',
  [[NEW, 'c.FewestMoves("Hall") == 0 && c.FewestMoves("Lake") == 2 && c.FewestMoves("Vault") == 2 && c.FewestMoves("Moon") == -1 && c.GetPlayer().GetPlace().GetName() == "Hall"'], ['Cave c = new Cave(new string[] { "A,ROOM,", "B,ROOM,", "C,ROOM," }, new string[] { "A,E,B" });', 'c.FewestMoves("B") == 1 && c.FewestMoves("C") == -1']],
  ['Test your program. The player starts in the Hall. What does FewestMoves return for the Shaft?', EX(3), '3', NEW, 'c.FewestMoves("Shaft")']);
task('4.1.1.7', 'words', 3, 'Cave Explorer: better input', '<p>Change Obey so that:</p><ul><li>capital letters and small letters both work</li><li>spaces before, after and between the words do not matter</li><li>the full names of the directions work, such as <code>go north</code></li><li><code>GO</code> with no direction, or with a word that is not a direction, gives the message <code>Go where?</code> instead of an error.</li></ul>', [{ swap: 'public string Obey(', code: 'public string Obey(string command)\n{\n    string[] words = command.ToUpper().Split(\' \', StringSplitOptions.RemoveEmptyEntries);\n    if (words.Length == 0)\n    {\n        return "I do not understand";\n    }\n    switch (words[0])\n    {\n        case "GO":\n            if (words.Length < 2 || !IsDirection(words[1]))\n            {\n                return "Go where?";\n            }\n            return Go(words[1][0]);\n        case "TAKE": return Take();\n        case "ITEMS": return player.ListItems();\n        default: return "I do not understand";\n    }\n}\n\nprivate bool IsDirection(string word)\n{\n    string[] names = { "N", "E", "S", "W", "NORTH", "EAST", "SOUTH", "WEST" };\n    return Array.IndexOf(names, word) >= 0;\n}' }],
  ['Changes the command to one case, or compares without case', 'Removes extra spaces before, after and between the words', 'Deals with an empty command without an error', 'Tests the number of words before using the second one', 'Accepts the full name and the first letter of each direction', 'Returns “Go where?” for a word that is not a direction, such as NOWHERE'], ['ToUpper makes a copy of a string in capital letters.', 'Split can leave empty strings when there are two spaces together. How can you remove them?', 'Is it enough to look at the first letter of the direction?'], ['The option RemoveEmptyEntries leaves out the empty strings that extra spaces make.', 'A list of the eight allowed words makes sure that a word such as NOWHERE is not read as north.'], 'Testing only the first letter, so that “go nowhere” moves the player to the north.',
  [[`${NEW}string a = c.Obey("go  south"); string b = c.Obey(" Take "); string e = c.Obey("Go n");`, 'a == "You are in the Store" && b == "You have the lamp" && e == "You are in the Hall"'], [`${NEW}string a = c.Obey("GO"); string b = c.Obey("go sideways"); string e = c.Obey(""); string f = c.Obey("   ");`, 'a == "Go where?" && b == "Go where?" && e == "I do not understand" && f == e']]);
task('4.1.1.16', 'explore', 4, 'Cave Explorer: which rooms can be reached?', '<p>Add a public subroutine CountRooms to the class Cave. It returns the number of rooms that the player could get to now, including the room where they are. The player can enter a locked room only if they already have its key. Ignore danger, and ignore items that could be found on the way.</p><p>Use recursion.</p>', [{ add: 'public string Obey(', code: 'public int CountRooms()\n{\n    return Explore(player.GetPlace(), new List<Room>());\n}\n\nprivate int Explore(Room room, List<Room> visited)\n{\n    visited.Add(room);\n    int total = 1;\n    foreach (char direction in Directions)\n    {\n        Room next = room.GetExit(direction);\n        if (next != null && next.CanEnter(player) && !visited.Contains(next))\n        {\n            total = total + Explore(next, visited);\n        }\n    }\n    return total;\n}' }],
  ['CountRooms has no parameters and returns an integer', 'Starts the recursion at the room where the player is', 'Records each room that has been visited', 'All the calls use the same record of visited rooms', 'Tries all four directions', 'Ignores directions without an exit', 'Uses CanEnter to test locked rooms', 'Calls itself only for rooms that have not been visited', 'Adds the result of each call to a total that starts at 1'], ['Use a second subroutine with the room and the list of visited rooms as parameters.', 'Each call counts its own room and adds the results of its calls.', 'A list is passed by reference, so all the calls share it.'], ['This is a depth-first search. Each call returns 1 for its own room, plus the counts for the new rooms that it can reach.', 'There is no separate base case. The recursion ends when all the rooms next to a room have been visited.'], 'Making a new list in every call. The search then goes round in circles without end.',
  [['Cave c = new Cave(new string[] { "A,ROOM,", "B,ROOM,", "C,ROOM," }, new string[] { "A,E,B" });', 'c.CountRooms() == 2'], [`${NEW}${all('GO E', 'TAKE')}`, 'c.CountRooms() == 6'], ['Cave c = new Cave(new string[] { "A,ROOM,", "B,LOCKED,,pass", "C,ROOM," }, new string[] { "A,E,B", "B,E,C" });', 'c.CountRooms() == 1']],
  ['Test your program at the start of the game, before any commands. What does CountRooms return?', EX(5), '5 (every room except the Vault)', NEW, 'c.CountRooms()']);
export default P.done();
