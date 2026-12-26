"""Independent answers for every generated question, worked out from the parameters alone.
Maths uses SymPy where an equation has to be solved; Computer Science uses exact fractions.
Usage: python3 tests/check.py cases.json"""
import json, sys, math
from fractions import Fraction as Fr
import sympy as sp
g = sp.Rational(49, 5)
R = lambda v: sp.Rational(str(v))
def big(e): return sp.Rational(str(sp.N(e, 40)))  # 40 digits held exactly: far finer than the 1e-7 test, and quick to solve with
def angle(p):
    if 'deg' in p: a = sp.pi * p['deg'] / 180; return big(sp.sin(a)), big(sp.cos(a))
    o, a, h = p['tri']; return sp.Rational(o, h), sp.Rational(a, h)
T, N_, a_, x_, F = sp.symbols('T N a x F', real=True)
def solve(eqs, syms): s = sp.linsolve(eqs, syms); return list(s)[0]
def flat(m, mu, Px, Py, acc=None):
    """Newton's second law for a block sliding right: returns (N, a)."""
    return solve([N_ + Py - m * g, Px - mu * N_ - m * a_], (N_, a_))
def friction(t, v, p, A):
    q = {k: R(w) if isinstance(w, (int, float)) and not isinstance(w, bool) else w for k, w in p.items()}
    s, c = angle(p['ang']) if 'ang' in p else (0, 1); mu, m = q.get('mu'), q.get('m')
    if t == 'fr-flat-limit': return [q['P'] / (m * g)] if v == 'mu' else [mu * m * g]
    if t == 'fr-flat-motion':
        if v == 'accel': return [flat(m, mu, q['P'], 0)[1]]
        d = sp.symbols('d'); return [sp.solve(sp.Rational(1, 2) * q['u']**2 - mu * g * d, d)[0]] if v == 'slide' else [sp.solve(sp.Rational(1, 2) * q['u']**2 - x_ * g * q['d'], x_)[0]]
    if t == 'fr-angled':
        if v in ('pull', 'push'): return [flat(m, mu, q['P'] * c, q['P'] * s * (-1 if v == 'push' else 1))[1]]
        if v == 'steady': return [q['P'] * c / (m * g - q['P'] * s)]
        pull = solve([N_ + T * s - m * g, T * c - mu * N_], (N_, T))[1]; push = solve([N_ - T * s - m * g, T * c - mu * N_], (N_, T))[1]
        return [pull] if v == 'limit' else [pull, push]
    if t == 'fr-slope-slide':
        M = m or 1; acc = lambda k: solve([N_ - M * g * c, M * g * s - k * N_ - M * a_], (N_, a_))[1]
        if v == 'accel': return [acc(mu)]
        if v == 'speed': return [math.sqrt(2 * acc(mu) * q['d'])]
        return [sp.solve(sp.Eq(g * s - x_ * g * c, 2 * q['d'] / q['t']**2), x_)[0]]
    if t == 'fr-slope-limit':
        if v == 'mu': return [s / c]
        if v == 'angle': return [sp.atan(mu) * 180 / sp.pi]
        A[1]['expect'] = 'It slides' if float(s) > float(mu * c) else 'It stays'; return [mu * m * g * c, None]
    if t == 'fr-slope-force':
        lo = solve([N_ - m * g * c, T + mu * N_ - m * g * s], (N_, T))[1]; hi = solve([N_ - m * g * c, T - mu * N_ - m * g * s], (N_, T))[1]
        if v == 'range': fr = m * g * s - q['P']; A[3]['expect'] = 'Up' if float(fr) > 0 else 'Down'; return [lo, hi, abs(fr), None]
        return [lo if v == 'least' else hi]
    if t == 'fr-slope-up':
        d = q['u']**2 / (2 * g * (s + mu * c)); out = [d]
        if v != 'dist': A[1]['expect'] = 'It slides' if float(s) > float(mu * c) else 'It stays'; out.append(None)
        if v == 'return': out.append(math.sqrt(q['u']**2 - 4 * mu * g * c * d))  # energy lost to friction both ways
        return out
    if t in ('fr-pulley', 'nl-pulley'):
        A_, k = q['mA'], mu or 0
        if v == 'maxmass': return [sp.solve(x_ * g - A_ * g * s - k * A_ * g * c, x_)[0]]
        B = q['mB']; drive = B * g * (big(sp.sin(sp.pi * p['be'] / 180)) if 'be' in p else 1)
        s2, c2 = (0, 1) if v == 'table' else (s, c)
        sol = solve([N_ - A_ * g * c2, T - A_ * g * s2 - k * N_ - A_ * a_, drive - T - B * a_], (N_, T, a_)); return [sol[2], sol[1]]
    if t == 'fr-horizontal':
        e = 1 if v == 'least' else -1  # horizontal and vertical components
        return [solve([N_ * c + e * mu * N_ * s - m * g, T + e * mu * N_ * c - N_ * s], (N_, T))[1]]
    if t == 'fr-two-stage':
        if v == 'released': return [q['P'] * (acc := flat(m, mu, q['P'], 0)[1]) * q['t']**2 / 2 / (mu * m * g)]  # work in = work out
        return [q['d'] * (s - mu * c) / mu]
    if t == 'nl-slope': return {'reaction': lambda: [m * g * c], 'slide': lambda: [g * s], 'pulled': lambda: [q['P'] / m - g * s], 'findangle': lambda: [sp.asin(q['w']**2 / (2 * g * q['d'])) * 180 / sp.pi]}[v]()
    if t == 'nl-vector':
        if v == 'accel': r = sp.Matrix(p['F']) + sp.Matrix(p['G']); return [r.norm() / m]
        if v == 'unknown': return [m * p['a'][i] - p['F'][i] for i in (0, 1)]
        X = p['F'][0] + p['g1']; y = sp.solve(sp.Matrix([[X, p['F'][1] + x_], p['d']]).det(), x_)[0]; return [y, sp.sqrt(X**2 + (p['F'][1] + y)**2) / m]
def loci(t, v, p, A):
    I = sp.I; X, Y = sp.symbols('X Y', real=True); P = lambda q: sp.Point(*[sp.nsimplify(k) for k in q]); Z = lambda q: ('z', q)
    TH = lambda d: sp.pi * d / 180
    if t == 'lo-circle':
        c, r = (p['a'], p['b']), p['R']
        if v == 'cartesian': A[0]['zero'] = [(c[0] + r, c[1]), (c[0], c[1] - r), (c[0] + r * .6, c[1] + r * .8)]; A[0]['nonzero'] = [c]; return [None]
        if v == 'diameter': C = sp.Circle(P(p['P']).midpoint(P(p['Q'])), P(p['P']).distance(P(p['Q'])) / 2); return [Z([C.center.x, C.center.y]), C.radius]
        return [Z(c), r]
    if t == 'lo-bisector':
        L = sp.Segment(P(p['a']), P(p['b'])).perpendicular_bisector()
        if v == 'param': return [sp.solve(L.equation(X, Y).subs(X, p['t']), Y)[0]]
        A[0]['zero'] = [tuple(map(float, q.args)) for q in L.points]; A[0]['nonzero'] = [p['a'], p['b']]; return [None]
    if t == 'lo-halfline':
        a = sp.Matrix([p['a'], p['b']]); u = sp.Matrix([sp.cos(TH(p['th'])), sp.sin(TH(p['th']))])
        if v == 'fromgraph': return [Z(list(a)), None]
        if v == 'point': i = 1 if p['askRe'] else 0; k = (p['known'] - a[i]) / u[i]; assert k > 0; return [a[1 - i] + k * u[1 - i]]
        if v == 'axis': i = 1 if p['cutX'] else 0; k = -a[i] / u[i]; assert k > 0; return [Z(list(a + k * u)), k]
        A[0]['zero'] = [tuple(map(float, a + k * u)) for k in (1, 3)]; A[0]['nonzero'] = [(float(a[0]), float(a[1] + 1))]
        assert A[1]['op'] == ('>' if u[0] > 0 else '<') and A[1]['value'] == p['a']; return [None, None]
    if t == 'lo-modrange':
        d = P(p['a']).distance(P(p['c0'])); far = [k * (d + p['R']) / d for k in p['a']]; return [d + p['R'], Z(far) if v == 'attained' else abs(d - p['R'])]
    if t == 'lo-argrange':
        m = sp.Symbol('m', real=True); a, b = p['a']; r = p['R']  # tangents y = m x: discriminant is zero
        aa, bb, cc = a * a - r * r, -2 * a * b, b * b - r * r; k = math.sqrt(a * a + b * b - r * r)
        # tangent points from the polar line a x + b y = a^2 + b^2 - r^2
        n = a * a + b * b; pts = [((a * k * k - s * b * r * k) / n, (b * k * k + s * a * r * k) / n) for s in (1, -1)]; ar = [math.atan2(y, x) for x, y in pts]
        return {'both': [max(ar), min(ar)], 'modulus': [max(ar), sp.sqrt(n - r * r)], 'touch': [None, max(ar), Z([a, 0])]}[v]
    if t == 'lo-intersect':
        if v == 'tworays': L = sp.Line(P(p['a']), slope=1).intersection(sp.Line(P(p['b']), slope=-1))[0]; return [Z([L.x, L.y]), 90]
        if v == 'raycentre': return [Z([p['c'][0] + p['R'] * sp.cos(TH(p['th'])), p['c'][1] + p['R'] * sp.sin(TH(p['th']))])]
        C = sp.Circle(P(p['c']), p['R'])
        if v == 'bisector': pts = C.intersection(sp.Segment(P(p['a']), P(p['b'])).perpendicular_bisector())
        else: pts = C.intersection(sp.Ray(P(p['a']), angle=TH(p['th'])))
        return [('zs', [(q.x, q.y) for q in pts])]
    if t == 'lo-nearline':
        L = sp.Line(P(p['a']), slope=sp.tan(TH(p['th']))) if 'th' in p else sp.Segment(P(p['a']), P(p['b'])).perpendicular_bisector(); d = L.distance(sp.Point(0, 0))
        if v != 'where': return [d]
        f = L.projection(sp.Point(0, 0)); A[0]['zero'] = [tuple(map(float, q.args)) for q in L.points]; A[0]['nonzero'] = [p['a']]; return [None, Z([f.x, f.y]), d]
    if t == 'lo-area':
        if v == 'segment': r = sp.sqrt(p['Rs']); d = P(p['c']).distance(P(p['far'])) / 2; h = sp.acos(d / r); return [r**2 * h - d * sp.sqrt(r**2 - d**2)]
        r, th = sp.symbols('r th'); return [sp.integrate(r, (r, p['r0'], p['R']), (th, TH(p['t1']), TH(p['t2'])))]
    if t == 'lo-region': return [None]
def tw(b): return int(b, 2) - (1 << len(b) if b[0] == '1' else 0)
def fl(m, e): return Fr(tw(m), 1 << (len(m) - 1)) * Fr(2) ** tw(e)
def tb(n, w): return format(n & ((1 << w) - 1), f'0{w}b')
def binary(t, v, p, A):
    f = lambda x: Fr(str(x)); a = [x.get('value') for x in A]; S = lambda *x: list(x)
    if t == 'b-unsigned': return {'b2d': lambda: [int(p['b'], 2)], 'd2b': lambda: [tb(p['n'], len(a[0]))], 'range': lambda: [2**p['n'] - 1, 2**p['n']], 'minbits': lambda: [p['M'].bit_length(), 2**p['M'].bit_length() - 1]}[v]()
    if t == 'b-add': s = sum(p['ns']); return S(tb(s, 8), *([s % 256, None] if v == 'carry' else []))
    if t == 'b-mul': return [tb(p['a'] * p['b'], p['w'])]
    if t == 'b-twos':
        if v == 'minbits': return [max((-p['lo'] - 1).bit_length(), p['hi'].bit_length()) + 1]
        return {'encode': lambda: [tb(p['n'], p['w'])], 'decode': lambda: [tw(p['b'])], 'range': lambda: [-2**(p['k'] - 1), 2**(p['k'] - 1) - 1]}[v]()
    if t == 'b-sub': return [tb(-p['b'], 8), tb(p['a'] - p['b'], 8)]
    if t == 'b-fixed': return [tb(int(f(p['val']) * 2**(8 - p['k'])), 8)] if v == 'd2b' else [Fr(tw(p['b']) if p.get('sg') else int(p['b'], 2), 2**(8 - p['k']))]
    if t == 'b-floatdec': return [fl(p['m'], p['e'])]
    if t in ('b-floatenc', 'b-norm') and v != 'spot':
        want = f(p['val']) if 'val' in p else fl(p['m'], p['e']); mb, eb = (p['mb'], p['eb']) if 'val' in p else (8, 4)
        hits = [(tb(m, mb), tb(e, eb)) for e in range(-2**(eb - 1), 2**(eb - 1)) for m in range(-2**(mb - 1), 2**(mb - 1)) if tb(m, mb)[0] != tb(m, mb)[1] and Fr(m, 2**(mb - 1)) * Fr(2)**e == want]
        assert len(hits) == 1; return list(hits[0])
    if t == 'b-norm': return [None]
    if t == 'b-error':
        if v == 'given': e = abs(f(p['a']) - f(p['s'])); return [e, e / f(p['a']) * 100]
        if v == 'compare': return [f(p['e']) / p['a'] * 100, f(p['e']) / p['b'] * 100, None]
        n = 2**p['f']; x = f(p['a']); s = Fr(round(x * n), n); return [s, abs(x - s), abs(x - s) / x * 100]
    if t == 'b-closest':
        if v == 'exact': return [None]
        if v == 'recurring': return [tb(int(f(p['x']) * 2**p['w']), p['w'])]
        x = f(p['val']); s = fl(a[0], a[1]); e = tw(a[1]); assert a[0].startswith('01') and s <= x < s + Fr(2)**(e - 5); return [None, None, s, (x - s) / x * 100]
    if t == 'b-range':
        mb, eb = p['mb'], p['eb']; mx = lambda m, e: Fr(2**(m - 1) - 1, 2**(m - 1)) * 2**(2**(e - 1) - 1)
        if v == 'tradeoff': return [mx(mb, eb), mx(mb - 1, eb + 1), None]
        return [None, None, {'maxpos': mx(mb, eb), 'minpos': Fr(1, 2) * Fr(2)**(-2**(eb - 1)), 'mostneg': -Fr(2)**(2**(eb - 1) - 1)}[v]] if fl(a[0], a[1]) == Fr(a[2]) else ['bad']
    if t == 'b-overflow':
        if v == 'twos': s = p['a'] + p['b']; A[2]['expect'] = 'No' if -128 <= s <= 127 else 'Yes, because the true'; return [tb(s, 8), tw(tb(s, 8)), None]
        hi, lo = 2**(p['eb'] - 1) - 1, -2**(p['eb'] - 1); s = p['x'] + p['y']; A[2]['expect'] = 'Overflow' if s - 1 > hi else 'Underflow' if s < lo else 'Neither'; return [hi, lo, None]
def agree(want, a):
    if isinstance(want, tuple):
        w = [want[1]] if want[0] == 'z' else want[1]; got = a['values']
        return len(w) == len(got) and all(any(all(abs(float(k) - h) < 1e-7 for k, h in zip(z, y)) for y in got) for z in w)
    if isinstance(want, str): return want == a['value']
    v = float(want); return abs(v - a['value']) <= 1e-7 * max(1, abs(v))
def curve(eq, pt):
    l, r = eq.split('='); X, Y = sp.symbols('x y'); return float(abs(sp.sympify(f'({l})-({r})'.replace('^', '**'), locals={'x': X, 'y': Y}, convert_xor=True).subs({X: pt[0], Y: pt[1]})))
import re
def tidy(e): return re.sub(r'(\d)([xy(])', r'\1*\2', e)
data = json.load(open(sys.argv[1]))['cases']; bad = []; n = 0; k = 0
for q in data:
    t, v, A = q['type'], q['variant'], q['answers']
    f = friction if t[:2] in ('fr', 'nl') else loci if t[:2] == 'lo' else binary
    try:
        W = f(t, v, q['params'], A)
        for w, a in zip(W, A):
            if w is not None: k += 1; assert agree(w, a), f'wanted {w}, app says {a}'
            if 'expect' in a: k += 1; assert a['choice'].startswith(a['expect']), f"wanted {a['expect']}, app says {a['choice']}"
            for pt in a.get('zero', []): k += 1; assert curve(tidy(a['value']), pt) < 1e-6, f"{pt} should be on {a['value']}"
            for pt in a.get('nonzero', []): k += 1; assert curve(tidy(a['value']), pt) > 1e-6, f"{pt} should not be on {a['value']}"
        n += 1
    except Exception as e: bad.append(f"{t}/{v} seed {q['seed']}: {type(e).__name__} {e} {q['params']}")
print(json.dumps({'questions': n, 'answers': k, 'bad': len(bad), 'first': bad[:12]})); sys.exit(1 if bad else 0)
