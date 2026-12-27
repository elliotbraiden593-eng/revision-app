// Compiles and runs one C# program inside the browser. The page talks to it through js/run/worker.js.
using System; using System.Collections.Generic; using System.Globalization; using System.IO; using System.Linq; using System.Reflection; using System.Runtime.InteropServices.JavaScript; using System.Text; using System.Text.Json.Nodes;
using Microsoft.CodeAnalysis; using Microsoft.CodeAnalysis.CSharp; using Microsoft.CodeAnalysis.CSharp.Syntax; using static Microsoft.CodeAnalysis.CSharp.SyntaxFactory;

public partial class Program {
  static readonly CSharpParseOptions Parse = new(LanguageVersion.CSharp12);
  static readonly CSharpCompilationOptions Options = new(OutputKind.ConsoleApplication, optimizationLevel: OptimizationLevel.Release, concurrentBuild: false, allowUnsafe: false, nullableContextOptions: NullableContextOptions.Disable);
  static List<MetadataReference> refs; static byte[] program; const string Home = "/work";
  // The same as in a new console project in Visual Studio.
  const string Usings = "global using System; global using System.Collections.Generic; global using System.IO; global using System.Linq;";
  // Every statement tells this class its line first. That gives the line of an error, and stops a program that never ends.
  const string Guard = @"
public class __Stop : System.Exception { public __Stop(string why) : base(why) { } }
public static class __G {
  public static int Line; public static long Steps, Until = long.MaxValue; static int wait = 4096; public static string Stopped;
  public static void L(int line) { Line = line; Steps++; if (--wait < 0) Look(); }
  public static void In(int line) { L(line); System.Runtime.CompilerServices.RuntimeHelpers.EnsureSufficientExecutionStack(); }
  // Random numbers start from a value that the page gives. So a program can be started again with one more line of input, and does the same as before.
  public static int First; static System.Random source, shared; public static int Seed() { source ??= new System.Random(First); return source.Next(); } public static System.Random Shared => shared ??= new System.Random(Seed());
  static void Look() { if (Stopped == null) { if (System.Environment.TickCount64 > Until) Stopped = ""time""; else if (System.GC.GetTotalMemory(false) > 300000000) Stopped = ""memory""; } if (Stopped != null) throw new __Stop(Stopped); wait = 4096; }
  public static void Exit(int code) { Stopped = ""exit""; wait = 0; throw new __Stop(Stopped); }
}
// The parts of Console that need a real window. Colours and positions are kept but not shown, and a key is the first letter of a typed line.
public static class __C {
  public static System.ConsoleColor ForegroundColor { get; set; } = System.ConsoleColor.Gray; public static System.ConsoleColor BackgroundColor { get; set; } public static string Title { get; set; } = string.Empty; public static bool CursorVisible { get; set; } = true;
  public static int WindowWidth { get; set; } = 120; public static int WindowHeight { get; set; } = 30; public static int BufferWidth { get; set; } = 120; public static int BufferHeight { get; set; } = 30; public static int CursorLeft { get; set; } public static int CursorTop { get; set; }
  public static void ResetColor() { ForegroundColor = System.ConsoleColor.Gray; BackgroundColor = System.ConsoleColor.Black; } public static void SetCursorPosition(int left, int top) { CursorLeft = left; CursorTop = top; } public static void Beep() { } public static void Beep(int f, int d) { } public static void Pause(bool hide = false) { }
  public static System.ConsoleKeyInfo ReadKey(bool hide = false) { var s = System.Console.ReadLine(); var c = string.IsNullOrEmpty(s) ? (char)13 : s[0]; return new System.ConsoleKeyInfo(c, (System.ConsoleKey)char.ToUpperInvariant(c), char.IsUpper(c), false, false); }
}";
  public static void Main() { }

  static List<MetadataReference> Refs() {
    if (refs != null) return refs; var me = typeof(Program).Assembly; refs = new();
    foreach (var n in me.GetManifestResourceNames().Where(n => n.StartsWith("ref."))) { using var s = me.GetManifestResourceStream(n); refs.Add(MetadataReference.CreateFromStream(s)); }
    return refs;
  }
  static JsonObject Diag(Diagnostic d) { var p = d.Location.GetLineSpan(); return new JsonObject { ["id"] = d.Id, ["error"] = d.Severity == DiagnosticSeverity.Error, ["file"] = p.Path ?? "", ["line"] = p.StartLinePosition.Line + 1, ["col"] = p.StartLinePosition.Character + 1, ["endLine"] = p.EndLinePosition.Line + 1, ["endCol"] = p.EndLinePosition.Character + 1, ["text"] = d.GetMessage(System.Globalization.CultureInfo.InvariantCulture) }; }

  /// Compiles a program, with or without tests. Gives { ok, diags }.
  [JSExport] public static string Compile(string code, string tests) {
    program = null; var tree = CSharpSyntaxTree.ParseText(code, Parse, "code"); var trees = new List<SyntaxTree> { tree, CSharpSyntaxTree.ParseText(Usings, Parse, "usings") }; if (tests != "") trees.Add(CSharpSyntaxTree.ParseText(tests, Parse, "tests"));
    var c = CSharpCompilation.Create("program", trees, Refs(), Options);
    var all = c.GetDiagnostics().Where(d => d.Severity >= DiagnosticSeverity.Warning && !(d.Severity == DiagnosticSeverity.Warning && d.Location.GetLineSpan().Path != "code")).ToList(); var bad = all.Any(d => d.Severity == DiagnosticSeverity.Error);
    var list = new JsonArray(all.OrderBy(d => d.Severity == DiagnosticSeverity.Error ? 0 : 1).ThenBy(d => d.Location.SourceSpan.Start).Take(40).Select(d => (JsonNode)Diag(d)).ToArray());
    if (!bad) {
      var guarded = CSharpSyntaxTree.Create((CSharpSyntaxNode)new Watch(tree).Visit(tree.GetRoot()), Parse, "code"); using var ms = new MemoryStream(); var r = c.ReplaceSyntaxTree(tree, guarded).AddSyntaxTrees(CSharpSyntaxTree.ParseText(Guard, Parse, "guard")).Emit(ms);
      if (!r.Success) { using var plain = new MemoryStream(); if (c.AddSyntaxTrees(CSharpSyntaxTree.ParseText(Guard, Parse, "guard")).Emit(plain).Success) program = plain.ToArray(); else return new JsonObject { ["ok"] = false, ["diags"] = new JsonArray(r.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error).Select(d => (JsonNode)Diag(d)).ToArray()) }.ToJsonString(); }
      else program = ms.ToArray();
    }
    return new JsonObject { ["ok"] = !bad, ["diags"] = list }.ToJsonString();
  }

  /// Runs what was compiled last. test: -1 for the program itself, or the number of a test. input: lines that are typed. more: ask for more input when the lines are used up.
  [JSExport] public static string Run(int test, string input, bool more, string files, int ms, int seed) {
    if (program == null) return "{\"error\":{\"type\":\"none\"}}"; var o = new JsonObject(); Directory.CreateDirectory(Home); Directory.SetCurrentDirectory(Home);
    foreach (var f in Directory.GetFiles(Home, "*", SearchOption.AllDirectories)) File.Delete(f); foreach (var d in Directory.GetDirectories(Home)) Directory.Delete(d, true); Directory.SetCurrentDirectory(Home);
    var given = JsonNode.Parse(files).AsObject(); foreach (var (n, t) in given) File.WriteAllText(n, (string)t);
    // Money and dates as in the United Kingdom, as on the computers in school.
    var uk = (CultureInfo)CultureInfo.InvariantCulture.Clone(); uk.NumberFormat.CurrencySymbol = "£"; uk.NumberFormat.CurrencyNegativePattern = 1; uk.NumberFormat.PercentPositivePattern = 1; uk.NumberFormat.PercentNegativePattern = 1; uk.DateTimeFormat.ShortDatePattern = "dd/MM/yyyy"; uk.DateTimeFormat.LongDatePattern = "dd MMMM yyyy"; CultureInfo.CurrentCulture = uk;
    var writer = new Out(); var reader = new In(JsonNode.Parse(input).AsArray().Select(x => (string)x).ToArray(), more, writer); Console.SetOut(writer); Console.SetError(writer); Console.SetIn(reader); var t0 = Environment.TickCount64; Type g = null;
    try {
      var a = Assembly.Load(program); g = a.GetType("__G"); g.GetField("Until").SetValue(null, t0 + ms); g.GetField("First").SetValue(null, seed);
      if (test >= 0) a.GetType("__Tests").GetMethod("Run").Invoke(null, new object[] { test }); else { var m = a.EntryPoint; m.Invoke(null, m.GetParameters().Length == 0 ? null : new object[] { Array.Empty<string>() }); }
    } catch (Exception e) {
      while (e is TargetInvocationException or TypeInitializationException && e.InnerException != null) e = e.InnerException;
      var type = e.GetType().Name; if (e is InsufficientExecutionStackException) type = "stack"; else if (type == "__Stop") type = e.Message; else if (e is TooMuch) type = "output";
      if (e is not NeedInput && type != "exit") o["error"] = new JsonObject { ["type"] = type, ["text"] = e.Message, ["line"] = (int)(g?.GetField("Line").GetValue(null) ?? 0) };
    }
    if (reader.Asked) o["need"] = true; if (reader.Ended) o["ended"] = true; if (g?.GetField("Stopped").GetValue(null) is string s && s != "exit" && !o.ContainsKey("error")) o["error"] = new JsonObject { ["type"] = s, ["line"] = (int)g.GetField("Line").GetValue(null) };
    o["out"] = writer.Parts; o["ms"] = Environment.TickCount64 - t0; o["steps"] = (long)(g?.GetField("Steps").GetValue(null) ?? 0L); var left = new JsonObject(); foreach (var f in Directory.GetFiles(Home, "*", SearchOption.AllDirectories).Take(20)) { var t = File.ReadAllText(f); left[Path.GetRelativePath(Home, f)] = t.Length > 20000 ? t[..20000] : t; } o["files"] = left;
    GC.Collect(); return o.ToJsonString();
  }
}

class NeedInput : Exception { }
class TooMuch : Exception { public TooMuch() : base("Too much output") { } }
/// Keeps what is printed, and what was typed, in the right order: ["printed", ["typed"], "printed" ...].
class Out : TextWriter {
  readonly StringBuilder now = new(); readonly JsonArray parts = new(); int total; const int Max = 200000; public override Encoding Encoding => Encoding.UTF8; public Out() { CoreNewLine = new[] { '\n' }; }
  public override void Write(char c) { if (++total > Max) throw new TooMuch(); now.Append(c); }
  public override void Write(string s) { if (s == null) return; if ((total += s.Length) > Max) throw new TooMuch(); now.Append(s); }
  public override void Write(char[] b, int i, int n) => Write(new string(b, i, n));
  public void Typed(string s) { Close1(); parts.Add((JsonNode)new JsonArray((JsonNode)s)); } void Close1() { if (now.Length > 0) parts.Add((JsonNode)now.ToString()); now.Clear(); }
  public JsonArray Parts { get { Close1(); return parts; } }
}
class In : TextReader {
  readonly string[] lines; readonly bool more; readonly Out o; int at; string rest; public bool Asked, Ended; public In(string[] l, bool m, Out w) { lines = l; more = m; o = w; }
  string Next() { if (at < lines.Length) { o.Typed(lines[at]); return lines[at++]; } if (more) { Asked = true; throw new NeedInput(); } Ended = true; return null; }
  public override string ReadLine() { if (rest != null) { var r = rest.TrimEnd('\n'); rest = null; return r; } return Next(); }
  public override int Peek() { rest ??= Next() is string s ? s + "\n" : null; return rest == null ? -1 : rest[0]; }
  public override int Read() { var c = Peek(); if (c >= 0) { rest = rest[1..]; if (rest == "") rest = null; } return c; }
  public override string ReadToEnd() { var b = new StringBuilder(); if (rest != null) b.Append(rest); rest = null; while (at < lines.Length) b.Append(Next()).Append('\n'); return b.ToString(); }
}

/// Puts "tell the guard the line" in front of every statement, and gives new Random() its start value.
class Watch : CSharpSyntaxRewriter {
  readonly SyntaxTree tree; readonly HashSet<string> names; public Watch(SyntaxTree t) { tree = t; names = t.GetRoot().DescendantNodes().OfType<BaseTypeDeclarationSyntax>().Select(x => x.Identifier.Text).ToHashSet(); }
  static readonly HashSet<string> Window = new() { "ForegroundColor", "BackgroundColor", "Title", "CursorVisible", "WindowWidth", "WindowHeight", "BufferWidth", "BufferHeight", "CursorLeft", "CursorTop", "ResetColor", "SetCursorPosition", "Beep", "ReadKey" };
  bool Is(SyntaxNode t, string name) => !names.Contains(name) && (t?.ToString() == name || t?.ToString() == "System." + name);
  bool IsRandom(SyntaxNode t) => Is(t, "Random"); static readonly ExpressionSyntax Seeded = ParseExpression("new global::System.Random(global::__G.Seed())"), Shared = ParseExpression("global::__G.Shared");
  public override SyntaxNode VisitObjectCreationExpression(ObjectCreationExpressionSyntax n) => IsRandom(n.Type) && n.ArgumentList?.Arguments.Count == 0 && n.Initializer == null ? Seeded.WithTriviaFrom(n) : base.VisitObjectCreationExpression(n);
  public override SyntaxNode VisitImplicitObjectCreationExpression(ImplicitObjectCreationExpressionSyntax n) => n.ArgumentList.Arguments.Count == 0 && n.Parent is EqualsValueClauseSyntax { Parent: var p } && IsRandom(p is PropertyDeclarationSyntax q ? q.Type : (p?.Parent as VariableDeclarationSyntax)?.Type) ? Seeded.WithTriviaFrom(n) : base.VisitImplicitObjectCreationExpression(n);
  public override SyntaxNode VisitMemberAccessExpression(MemberAccessExpressionSyntax n) => n.Name.Identifier.Text == "Shared" && IsRandom(n.Expression) ? Shared.WithTriviaFrom(n)
    : Window.Contains(n.Name.Identifier.Text) && Is(n.Expression, "Console") ? ParseExpression(n.Name.Identifier.Text == "ReadKey" && n.Parent is InvocationExpressionSyntax { Parent: ExpressionStatementSyntax } ? "global::__C.Pause" : "global::__C." + n.Name.Identifier.Text).WithTriviaFrom(n)
    : n.Name.Identifier.Text == "Exit" && Is(n.Expression, "Environment") ? ParseExpression("global::__G.Exit").WithTriviaFrom(n) : base.VisitMemberAccessExpression(n);
  int LineOf(SyntaxNode n) => tree.GetLineSpan(n.Span).StartLinePosition.Line + 1;
  static StatementSyntax Tell(string what, int line) => ExpressionStatement(InvocationExpression(MemberAccessExpression(SyntaxKind.SimpleMemberAccessExpression, AliasQualifiedName(IdentifierName(Token(SyntaxKind.GlobalKeyword)), IdentifierName("__G")), IdentifierName(what))).AddArgumentListArguments(Argument(LiteralExpression(SyntaxKind.NumericLiteralExpression, Literal(line)))));
  IEnumerable<StatementSyntax> Each(IEnumerable<StatementSyntax> list) { foreach (var s in list) { if (s is not LocalFunctionStatementSyntax) yield return Tell("L", LineOf(s)); yield return (StatementSyntax)Visit(s); } }
  BlockSyntax Body(BlockSyntax b) { var n = (BlockSyntax)VisitBlock(b); return n.WithStatements(n.Statements.Insert(0, Tell("In", LineOf(b)))); }
  StatementSyntax Loop(SyntaxNode loop, StatementSyntax s) { var i = Inner(s) as BlockSyntax ?? Block(); return i.WithStatements(i.Statements.Insert(0, Tell("L", LineOf(loop)))); }
  StatementSyntax Inner(StatementSyntax s) => s is BlockSyntax b ? (StatementSyntax)Visit(b) : Block(Each(new[] { s }));
  public override SyntaxNode VisitBlock(BlockSyntax n) => n.WithStatements(List(Each(n.Statements)));
  public override SyntaxNode VisitSwitchSection(SwitchSectionSyntax n) => ((SwitchSectionSyntax)n).WithStatements(List(Each(n.Statements)));
  public override SyntaxNode VisitGlobalStatement(GlobalStatementSyntax n) => base.VisitGlobalStatement(n);
  public override SyntaxNode VisitCompilationUnit(CompilationUnitSyntax n) { var m = new List<MemberDeclarationSyntax>(); foreach (var x in n.Members) { if (x is GlobalStatementSyntax g && g.Statement is not LocalFunctionStatementSyntax) m.Add(GlobalStatement(Tell("L", LineOf(x)))); m.Add((MemberDeclarationSyntax)Visit(x)); } return n.WithMembers(List(m)); }
  public override SyntaxNode VisitIfStatement(IfStatementSyntax n) => n.WithCondition((ExpressionSyntax)Visit(n.Condition)).WithStatement(Inner(n.Statement)).WithElse(n.Else?.WithStatement(Inner(n.Else.Statement)));
  public override SyntaxNode VisitWhileStatement(WhileStatementSyntax n) => n.WithCondition((ExpressionSyntax)Visit(n.Condition)).WithStatement(Loop(n, n.Statement));
  public override SyntaxNode VisitDoStatement(DoStatementSyntax n) => n.WithCondition((ExpressionSyntax)Visit(n.Condition)).WithStatement(Loop(n, n.Statement));
  public override SyntaxNode VisitForStatement(ForStatementSyntax n) => ((ForStatementSyntax)base.VisitForStatement(n.WithStatement(EmptyStatement()))).WithStatement(Loop(n, n.Statement));
  public override SyntaxNode VisitForEachStatement(ForEachStatementSyntax n) => n.WithExpression((ExpressionSyntax)Visit(n.Expression)).WithStatement(Loop(n, n.Statement));
  public override SyntaxNode VisitUsingStatement(UsingStatementSyntax n) => ((UsingStatementSyntax)base.VisitUsingStatement(n.WithStatement(EmptyStatement()))).WithStatement(Inner(n.Statement));
  static bool Void(TypeSyntax t) => t is PredefinedTypeSyntax p && p.Keyword.IsKind(SyntaxKind.VoidKeyword);
  BlockSyntax FromArrow(ArrowExpressionClauseSyntax a, TypeSyntax type) { var e = (ExpressionSyntax)Visit(a.Expression); StatementSyntax s = e is ThrowExpressionSyntax t ? ThrowStatement(t.Expression) : Void(type) ? ExpressionStatement(e) : ReturnStatement(Token(SyntaxKind.ReturnKeyword).WithTrailingTrivia(Space), e, Token(SyntaxKind.SemicolonToken)); return Block(Tell("In", LineOf(a.Expression)), s); }
  static bool Plain(SyntaxTokenList m, TypeSyntax t) => !m.Any(SyntaxKind.AsyncKeyword) && t is not RefTypeSyntax;
  public override SyntaxNode VisitMethodDeclaration(MethodDeclarationSyntax n) { if (n.Body != null) return n.WithBody(Body(n.Body)); return n.ExpressionBody != null && Plain(n.Modifiers, n.ReturnType) ? n.WithExpressionBody(null).WithSemicolonToken(default).WithBody(FromArrow(n.ExpressionBody, n.ReturnType)) : n; }
  public override SyntaxNode VisitLocalFunctionStatement(LocalFunctionStatementSyntax n) { if (n.Body != null) return n.WithBody(Body(n.Body)); return n.ExpressionBody != null && Plain(n.Modifiers, n.ReturnType) ? n.WithExpressionBody(null).WithSemicolonToken(default).WithBody(FromArrow(n.ExpressionBody, n.ReturnType)) : n; }
  public override SyntaxNode VisitConstructorDeclaration(ConstructorDeclarationSyntax n) => n.Body != null ? ((ConstructorDeclarationSyntax)base.VisitConstructorDeclaration(n.WithBody(Block()))).WithBody(Body(n.Body)) : base.VisitConstructorDeclaration(n);
  public override SyntaxNode VisitPropertyDeclaration(PropertyDeclarationSyntax n) => n.ExpressionBody != null && n.Type is not RefTypeSyntax ? n.WithExpressionBody(null).WithSemicolonToken(default).WithAccessorList(AccessorList(SingletonList(AccessorDeclaration(SyntaxKind.GetAccessorDeclaration, FromArrow(n.ExpressionBody, n.Type))))) : base.VisitPropertyDeclaration(n);
  public override SyntaxNode VisitAccessorDeclaration(AccessorDeclarationSyntax n) => n.Body != null ? n.WithBody(Body(n.Body)) : base.VisitAccessorDeclaration(n);
}
