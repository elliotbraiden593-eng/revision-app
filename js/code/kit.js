// Short ways to write exercises. The checked list is in js/core/code.js.
export const C = String.raw;
const say = JSON.stringify;
/** A test that types `input` and compares everything that is printed. */
export const io = (input, out, tip) => ({ in: input, out, ...(tip ? { hide: true, tip } : {}) });
/** A test that types `input` and looks for these texts in the output, in this order. */
export const has = (input, list, tip, more = {}) => ({ in: input, has: list, ...more, ...(tip ? { hide: true, tip } : {}) });
/** Arrays and lists as they are written on paper: {3, 9}. */
const paper = s => s.replace(/new \w+\[0\]|new List<\w+>\(\)/g, '{}').replace(/new(?:\[,?\]| List<\w+>)\s*/g, '');
/** A test that calls a static method: call('int', 'Largest', ['new[] {3, 9}'], '9'). */
export const call = (type, name, args, want, tip) => ({ name: paper(`${name}(${args.join(', ')})`), want: paper(want), run: `T.Is(T.Call<${type}>(${[say(name), ...args.map(a => `(object)(${a})`)].join(', ')}), ${want}, ${say(paper(`${name}(${args.join(', ')})`))});`, ...(tip ? { hide: true, tip } : {}) });
/** A test in C#. */
export const run = (name, code, tip) => ({ name, run: code, ...(tip ? { hide: true, tip } : {}) });
/** A program with only Main. */
export const main = body => `using System;\n\nclass Program\n{\n    static void Main(string[] args)\n    {\n${body.replace(/^\n|\s+$/g, '').split('\n').map(l => (l ? `        ${l}` : l)).join('\n')}\n    }\n}\n`;
/** A program with Main and other methods. */
export const prog = (methods, body) => `using System;\nusing System.Collections.Generic;\n\nclass Program\n{\n${methods.replace(/^\n|\s+$/g, '').split('\n').map(l => (l ? `    ${l}` : l)).join('\n')}\n\n    static void Main(string[] args)\n    {\n${body.replace(/^\n|\s+$/g, '').split('\n').map(l => (l ? `        ${l}` : l)).join('\n')}\n    }\n}\n`;
/** A program with classes of its own, and Main. */
export const types = (classes, body) => `using System;\nusing System.Collections.Generic;\n\n${classes.trim()}\n\nclass Program\n{\n    static void Main(string[] args)\n    {\n${body.replace(/^\n|\s+$/g, '').split('\n').map(l => (l ? `        ${l}` : l)).join('\n')}\n    }\n}\n`;
