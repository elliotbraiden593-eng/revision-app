// The parts of CodeMirror 6 that the C# editor uses. Build: see vendor/codemirror/README.md
import { EditorState, Compartment } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine, highlightActiveLineGutter, drawSelection } from '@codemirror/view';
import { defaultKeymap, history, historyKeymap, indentWithTab, undo, redo, insertNewlineAndIndent } from '@codemirror/commands';
import { StreamLanguage, syntaxHighlighting, indentUnit, bracketMatching, indentOnInput } from '@codemirror/language';
import { csharp } from '@codemirror/legacy-modes/mode/clike';
import { closeBrackets, closeBracketsKeymap } from '@codemirror/autocomplete';
import { setDiagnostics, lintGutter } from '@codemirror/lint';
import { classHighlighter } from '@lezer/highlight';

// "value" is only special inside a set { } block. As a normal name it should look like one.
const sharp = { ...csharp, token(stream, state) { const t = csharp.token(stream, state); return t === 'keyword' && stream.current() === 'value' ? 'variable' : t; } };

/** An editor for C# in `parent`. o: { text, label, onChange(text), onRun() } */
export function makeEditor(parent, o) {
  const free = new Compartment(), view = new EditorView({ parent, state: EditorState.create({ doc: o.text, extensions: [
    lineNumbers(), highlightActiveLine(), highlightActiveLineGutter(), history(), drawSelection(), indentUnit.of('    '), EditorState.tabSize.of(4), StreamLanguage.define(sharp), syntaxHighlighting(classHighlighter), bracketMatching(), closeBrackets(), indentOnInput(), lintGutter(),
    keymap.of([{ key: 'Mod-Enter', run: () => { o.onRun?.(); return true; } }, ...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]), free.of([]),
    EditorView.contentAttributes.of({ 'aria-label': o.label, autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', autocomplete: 'off' }), EditorView.updateListener.of(u => u.docChanged && o.onChange?.(u.state.doc.toString()))
  ] }) });
  return {
    view, get text() { return view.state.doc.toString(); },
    set text(t) { view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: t }, selection: { anchor: Math.min(view.state.selection.main.anchor, t.length) } }); },
    insert(t, back = 0) { view.dispatch(view.state.replaceSelection(t)); if (back) view.dispatch({ selection: { anchor: view.state.selection.main.head - back } }); view.focus(); },
    newline() { insertNewlineAndIndent(view); }, undo() { undo(view); }, redo() { redo(view); }, focus() { view.focus(); },
    goTo(line, col = 1) { const l = view.state.doc.line(Math.min(Math.max(line, 1), view.state.doc.lines)); view.dispatch({ selection: { anchor: Math.min(l.from + col - 1, l.to) }, effects: EditorView.scrollIntoView(l.from, { y: 'center' }) }); view.focus(); },
    /** list: [{ line, col, endLine, endCol, error, text }] */
    marks(list) { const d = view.state.doc, at = (l, c) => { const x = d.line(Math.min(Math.max(l, 1), d.lines)); return Math.min(x.from + c - 1, x.to); }; view.dispatch(setDiagnostics(view.state, list.map(m => { const from = at(m.line, m.col), to = Math.max(from, at(m.endLine, m.endCol)); return { from, to, severity: m.error ? 'error' : 'warning', message: m.text }; }).sort((a, b) => a.from - b.from))); },
    lock(on) { view.dispatch({ effects: free.reconfigure(on ? EditorState.readOnly.of(true) : []) }); }, destroy() { view.destroy(); }
  };
}
