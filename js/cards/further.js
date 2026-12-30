// Flashcards for Core Pure, Further Mechanics 1 and Decision 1. The format is explained in pure.js.
export const FURTHER = String.raw`
# further:1.1
indsteps ¦ L? ¦ The four steps of proof by induction ¦ 1. Basis: show that it is true for $n = 1$.<br>2. Assumption: assume that it is true for $n = k$.<br>3. Induction: use this to show that it is true for $n = k + 1$.<br>4. Conclusion: "If it is true for $n = k$, it is true for $n = k + 1$. It is true for $n = 1$, so it is true for all positive integers $n$."
indsum ¦ L? ¦ Induction with a sum: how do you get from $n = k$ to $n = k + 1$? ¦ Add term $k + 1$ to the formula for the sum of $k$ terms. Then factorise it into the formula with $k + 1$ in place of $k$.
# further:1.1c
indmat ¦ L? ¦ Induction with a matrix power: how do you get from $n = k$ to $n = k + 1$? ¦ $\mathbf{M}^{k+1} = \mathbf{M}^k\mathbf{M}$. Multiply the assumed matrix by $\mathbf{M}$.
# further:2.1
conjroots ¦ L ¦ A polynomial equation with real coefficients has the root $p + qi$. Which other root must it have? ¦ The conjugate, $p - qi$
quadroots ¦ L ¦ Write the quadratic equation with roots $\alpha$ and $\beta$. ¦ $z^2 - (\alpha + \beta)z + \alpha\beta = 0$
# further:2.2
isq ¦ L ¦ $i^2$, $i^3$ and $i^4$ ¦ $i^2 = -1$<br>$i^3 = -i$<br>$i^4 = 1$
cdivide ¦ L? ¦ How do you divide complex numbers in the form $a + bi$? ¦ Multiply the top and the bottom by the conjugate of the bottom.
# further:2.3
zzstar ¦ L ¦ $z = x + iy$. What is $zz^*$? ¦ $zz^* = x^2 + y^2 = |z|^2$
zplusstar ¦ L ¦ $z = x + iy$. What are $z + z^*$ and $z - z^*$? ¦ $z + z^* = 2x$<br>$z - z^* = 2iy$
# further:2.4
argand ¦ L? ¦ What do $z_1 + z_2$ and $z_1 - z_2$ look like on an Argand diagram? ¦ They work like vectors. $z_1 + z_2$ is the diagonal of a parallelogram. $z_1 - z_2$ goes from $z_2$ to $z_1$, so $|z_1 - z_2|$ is the distance between them.
# further:2.5
cmod ¦ L ¦ The modulus of $z = x + iy$ ¦ $|z| = \sqrt{x^2 + y^2}$
carg ¦ L? ¦ Which values can the principal argument of $z$ take? How do you find it? ¦ $-\pi < \arg z \le \pi$. Find $\arctan\left|\frac{y}{x}\right|$, then use a sketch to choose the right quadrant.
modarg ¦ L ¦ Write $z$ in modulus-argument form. ¦ $z = r(\cos\theta + i\sin\theta)$, where $r = |z|$ and $\theta = \arg z$
# further:2.6
modmul ¦ L ¦ The modulus and the argument of $z_1z_2$ ¦ $|z_1z_2| = |z_1||z_2|$<br>$\arg(z_1z_2) = \arg z_1 + \arg z_2$<br>Add or subtract $2\pi$ if you need the principal argument.
moddiv ¦ L ¦ The modulus and the argument of $\frac{z_1}{z_2}$ ¦ $\left|\frac{z_1}{z_2}\right| = \frac{|z_1|}{|z_2|}$<br>$\arg\left(\frac{z_1}{z_2}\right) = \arg z_1 - \arg z_2$<br>Add or subtract $2\pi$ if you need the principal argument.
# further:2.7
locircle ¦ L ¦ The locus $|z - a| = r$ ¦ A circle with centre $a$ and radius $r$
lobisector ¦ L ¦ The locus $|z - a| = |z - b|$ ¦ The perpendicular bisector of the line segment from $a$ to $b$
loarg ¦ L ¦ The locus $\arg(z - a) = \theta$ ¦ A half-line from $a$ at an angle $\theta$ to the positive real direction. The point $a$ is not included.
# further:2.8
demoivre ¦ B17 ¦ De Moivre's theorem ¦ $\{r(\cos\theta + i\sin\theta)\}^n = r^n(\cos n\theta + i\sin n\theta)$
zplus ¦ L ¦ $z = \cos\theta + i\sin\theta$. What is $z^n + \frac{1}{z^n}$? ¦ $z^n + \frac{1}{z^n} = 2\cos n\theta$
zminus ¦ L ¦ $z = \cos\theta + i\sin\theta$. What is $z^n - \frac{1}{z^n}$? ¦ $z^n - \frac{1}{z^n} = 2i\sin n\theta$
cospower ¦ L? ¦ How do you write $\cos 5\theta$ in powers of $\cos\theta$? ¦ Expand $(\cos\theta + i\sin\theta)^5$ and take the real part. Then use $\sin^2\theta = 1 - \cos^2\theta$.
# further:2.9
euler ¦ L ¦ Euler's relation ¦ $e^{i\theta} = \cos\theta + i\sin\theta$
coseuler ¦ L ¦ $\cos\theta$ in terms of $e^{i\theta}$ ¦ $\cos\theta = \frac{1}{2}(e^{i\theta} + e^{-i\theta})$
sineuler ¦ L ¦ $\sin\theta$ in terms of $e^{i\theta}$ ¦ $\sin\theta = \frac{1}{2i}(e^{i\theta} - e^{-i\theta})$
expmul ¦ L ¦ $z_1 = r_1e^{i\theta_1}$ and $z_2 = r_2e^{i\theta_2}$. Find $z_1z_2$ and $\frac{z_1}{z_2}$. ¦ $z_1z_2 = r_1r_2e^{i(\theta_1 + \theta_2)}$<br>$\frac{z_1}{z_2} = \frac{r_1}{r_2}e^{i(\theta_1 - \theta_2)}$
# further:2.10
unity ¦ B17 ¦ The roots of $z^n = 1$ ¦ $z = e^{\frac{2\pi ki}{n}}$ for $k = 0, 1, 2, \dots, n - 1$
nthroots ¦ L ¦ The roots of $z^n = re^{i\theta}$ ¦ $z = r^{\frac{1}{n}}e^{\frac{i(\theta + 2\pi k)}{n}}$ for $k = 0, 1, 2, \dots, n - 1$
sumunity ¦ L ¦ What is the sum of the $n$th roots of unity, for $n \ge 2$? ¦ $1 + \omega + \omega^2 + \dots + \omega^{n-1} = 0$
# further:2.11
polygon ¦ L ¦ One vertex of a regular $n$-gon with centre $O$ is $z_1$. How do you find the other vertices? ¦ Multiply by $\omega = e^{\frac{2\pi i}{n}}$ again and again:<br>$z_1\omega, z_1\omega^2, \dots$
# further:3.1
matmult ¦ L? ¦ When can you multiply matrices $\mathbf{A}$ and $\mathbf{B}$ to get $\mathbf{AB}$, and what size is the answer? ¦ When the number of columns of $\mathbf{A}$ equals the number of rows of $\mathbf{B}$. The answer has the rows of $\mathbf{A}$ and the columns of $\mathbf{B}$. In general $\mathbf{AB} \ne \mathbf{BA}$.
# further:3.2
identity ¦ L ¦ The $2 \times 2$ identity matrix and what it does ¦ $\mathbf{I} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix}$<br>$\mathbf{AI} = \mathbf{IA} = \mathbf{A}$
# further:3.3
matcolumns ¦ L ¦ What do the columns of a $2 \times 2$ transformation matrix show? ¦ The first column is the image of $\begin{pmatrix} 1 \\ 0 \end{pmatrix}$. The second column is the image of $\begin{pmatrix} 0 \\ 1 \end{pmatrix}$.
matrot ¦ B17 ¦ The matrix of a rotation anticlockwise through $\theta$ about $O$ ¦ $\begin{pmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{pmatrix}$
matref ¦ B17 ¦ The matrix of a reflection in the line $y = (\tan\theta)x$ ¦ $\begin{pmatrix} \cos 2\theta & \sin 2\theta \\ \sin 2\theta & -\cos 2\theta \end{pmatrix}$
matscale ¦ L ¦ What does the matrix $\begin{pmatrix} a & 0 \\ 0 & b \end{pmatrix}$ do? ¦ A stretch with scale factor $a$ parallel to the $x$-axis and scale factor $b$ parallel to the $y$-axis. If $a = b$, it is an enlargement with centre $O$.
matorder ¦ L ¦ Which transformation comes first in $\mathbf{AB}$? ¦ $\mathbf{B}$ first, then $\mathbf{A}$
# further:3.3b
matrotx ¦ L ¦ The matrix of a rotation through $\theta$ about the $x$-axis ¦ $\begin{pmatrix} 1 & 0 & 0 \\ 0 & \cos\theta & -\sin\theta \\ 0 & \sin\theta & \cos\theta \end{pmatrix}$
matroty ¦ L ¦ The matrix of a rotation through $\theta$ about the $y$-axis ¦ $\begin{pmatrix} \cos\theta & 0 & \sin\theta \\ 0 & 1 & 0 \\ -\sin\theta & 0 & \cos\theta \end{pmatrix}$
matrotz ¦ L ¦ The matrix of a rotation through $\theta$ about the $z$-axis ¦ $\begin{pmatrix} \cos\theta & -\sin\theta & 0 \\ \sin\theta & \cos\theta & 0 \\ 0 & 0 & 1 \end{pmatrix}$
matrefz ¦ L ¦ The matrix of a reflection in the plane $z = 0$ ¦ $\begin{pmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & -1 \end{pmatrix}$
# further:3.4
invpoint ¦ L? ¦ How do you find the invariant points of $\mathbf{M}$? ¦ Solve $\mathbf{M}\begin{pmatrix} x \\ y \end{pmatrix} = \begin{pmatrix} x \\ y \end{pmatrix}$.
invline ¦ L? ¦ What is the difference between a line of invariant points and an invariant line? ¦ On a line of invariant points, each point stays where it is.<br>On an invariant line, each point goes to a point on the same line.
# further:3.5
det2 ¦ L ¦ The determinant of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ ¦ $ad - bc$
detarea ¦ L ¦ What does the determinant of a $2 \times 2$ transformation matrix tell you? ¦ $\text{area of image} = |\det\mathbf{M}| \times \text{area of object}$<br>If $\det\mathbf{M} < 0$, the shape is also turned over (the orientation is reversed).
detprod ¦ L ¦ $\det(\mathbf{AB})$ ¦ $\det(\mathbf{AB}) = \det\mathbf{A} \times \det\mathbf{B}$
det3 ¦ L ¦ The determinant of $\begin{pmatrix} a & b & c \\ d & e & f \\ g & h & i \end{pmatrix}$ ¦ $a(ei - fh) - b(di - fg) + c(dh - eg)$
# further:3.6
inv2 ¦ L ¦ The inverse of $\begin{pmatrix} a & b \\ c & d \end{pmatrix}$ ¦ $\frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}$
invprod ¦ L ¦ $(\mathbf{AB})^{-1}$ ¦ $(\mathbf{AB})^{-1} = \mathbf{B}^{-1}\mathbf{A}^{-1}$
singular ¦ L ¦ When is a matrix singular, and what does that mean? ¦ When its determinant is $0$. It has no inverse.
# further:3.6b
inv3 ¦ L? ¦ The steps to find the inverse of a $3 \times 3$ matrix by hand ¦ 1. Find the determinant.<br>2. Replace each element by its minor.<br>3. Change signs in the pattern $+ - +$, $- + -$, $+ - +$.<br>4. Swap the rows and the columns (transpose).<br>5. Divide by the determinant.
# further:3.7
solve3 ¦ L ¦ Solve $\mathbf{M}\begin{pmatrix} x \\ y \\ z \end{pmatrix} = \mathbf{v}$, when $\mathbf{M}$ has an inverse. ¦ $\begin{pmatrix} x \\ y \\ z \end{pmatrix} = \mathbf{M}^{-1}\mathbf{v}$
# further:3.8
planes1 ¦ L? ¦ Three planes have the matrix $\mathbf{M}$ and $\det\mathbf{M} \ne 0$. How do they meet? ¦ At one point. The equations are consistent and have one solution.
planes0 ¦ L? ¦ Three planes have the matrix $\mathbf{M}$ and $\det\mathbf{M} = 0$. No two planes are parallel. How can they be arranged? ¦ Consistent equations: they meet along a line (a sheaf).<br>Inconsistent equations: they form a triangular prism and have no common point.
# further:4.1
rootsquad ¦ L ¦ $ax^2 + bx + c = 0$ has roots $\alpha$ and $\beta$. Find their sum and their product. ¦ $\alpha + \beta = -\frac{b}{a}$<br>$\alpha\beta = \frac{c}{a}$
rootscubic ¦ L ¦ $ax^3 + bx^2 + cx + d = 0$ has roots $\alpha$, $\beta$, $\gamma$. Find $\sum\alpha$, $\sum\alpha\beta$ and $\alpha\beta\gamma$. ¦ $\alpha + \beta + \gamma = -\frac{b}{a}$<br>$\alpha\beta + \beta\gamma + \gamma\alpha = \frac{c}{a}$<br>$\alpha\beta\gamma = -\frac{d}{a}$
rootsquartic ¦ L ¦ $ax^4 + bx^3 + cx^2 + dx + e = 0$ has roots $\alpha$, $\beta$, $\gamma$, $\delta$. Find the four sums and products. ¦ $\sum\alpha = -\frac{b}{a}$<br>$\sum\alpha\beta = \frac{c}{a}$<br>$\sum\alpha\beta\gamma = -\frac{d}{a}$<br>$\alpha\beta\gamma\delta = \frac{e}{a}$
sumsq2 ¦ L ¦ $\alpha^2 + \beta^2$ from the sum and the product ¦ $\alpha^2 + \beta^2 = (\alpha + \beta)^2 - 2\alpha\beta$
sumcube2 ¦ L ¦ $\alpha^3 + \beta^3$ from the sum and the product ¦ $\alpha^3 + \beta^3 = (\alpha + \beta)^3 - 3\alpha\beta(\alpha + \beta)$
sumsq3 ¦ L ¦ $\alpha^2 + \beta^2 + \gamma^2$ from the sums ¦ $\alpha^2 + \beta^2 + \gamma^2 = (\alpha + \beta + \gamma)^2 - 2(\alpha\beta + \beta\gamma + \gamma\alpha)$
sumrecip ¦ L ¦ $\frac{1}{\alpha} + \frac{1}{\beta} + \frac{1}{\gamma}$ from the sums ¦ $\frac{1}{\alpha} + \frac{1}{\beta} + \frac{1}{\gamma} = \frac{\alpha\beta + \beta\gamma + \gamma\alpha}{\alpha\beta\gamma}$
# further:4.2
transroots ¦ L ¦ The roots of an equation in $x$ are $\alpha$, $\beta$, $\gamma$. How do you find the equation with roots $p\alpha + q$, $p\beta + q$, $p\gamma + q$? ¦ Let $w = px + q$, so $x = \frac{w - q}{p}$. Substitute this for $x$ and simplify.
# further:4.3
sumr ¦ L ¦ $\sum_{r=1}^{n} r$ ¦ $\frac{1}{2}n(n + 1)$
sumr2 ¦ B17 ¦ $\sum_{r=1}^{n} r^2$ ¦ $\frac{1}{6}n(n + 1)(2n + 1)$
sumr3 ¦ B17 ¦ $\sum_{r=1}^{n} r^3$ ¦ $\frac{1}{4}n^2(n + 1)^2$
# further:4.4
differences ¦ L ¦ Method of differences: $\sum_{r=1}^{n} (f(r) - f(r + 1))$ ¦ $f(1) - f(n + 1)$. Write out the first few and the last few terms, and show what cancels.
# further:4.5
maclaurin ¦ B18 ¦ The Maclaurin series of $f(x)$ ¦ $f(x) = f(0) + xf'(0) + \frac{x^2}{2!}f''(0) + \dots + \frac{x^r}{r!}f^{(r)}(0) + \dots$
# further:4.6
serexp ¦ B18 ¦ The Maclaurin series of $e^x$, and when it is valid ¦ $1 + x + \frac{x^2}{2!} + \frac{x^3}{3!} + \dots$<br>Valid for all $x$
serln ¦ B18 ¦ The Maclaurin series of $\ln(1 + x)$, and when it is valid ¦ $x - \frac{x^2}{2} + \frac{x^3}{3} - \dots$<br>Valid for $-1 < x \le 1$
sersin ¦ B18 ¦ The Maclaurin series of $\sin x$, and when it is valid ¦ $x - \frac{x^3}{3!} + \frac{x^5}{5!} - \dots$<br>Valid for all $x$
sercos ¦ B18 ¦ The Maclaurin series of $\cos x$, and when it is valid ¦ $1 - \frac{x^2}{2!} + \frac{x^4}{4!} - \dots$<br>Valid for all $x$
# further:5.1
volx ¦ L ¦ The volume when $y = f(x)$ from $x = a$ to $x = b$ is rotated through $2\pi$ about the $x$-axis ¦ $V = \pi\int_a^b y^2\,dx$
voly ¦ L ¦ The volume when a curve from $y = c$ to $y = d$ is rotated through $2\pi$ about the $y$-axis ¦ $V = \pi\int_c^d x^2\,dy$
# further:5.1b
volparam ¦ L ¦ The volume about the $x$-axis for a curve with parameter $t$ ¦ $V = \pi\int y^2\,\frac{dx}{dt}\,dt$. Change the limits to values of $t$.
# further:5.2
improper ¦ L? ¦ When is an integral improper, and how do you work it out? ¦ When a limit is infinite, or the function is not defined somewhere in the interval. Replace that limit by $t$, integrate, then let $t$ tend to the limit.
converge ¦ L? ¦ When does an improper integral converge? ¦ When the limit exists and is finite. If not, the integral diverges.
# further:5.3
meanvalue ¦ L ¦ The mean value of $f(x)$ over $[a, b]$ ¦ $\frac{1}{b - a}\int_a^b f(x)\,dx$
meanchange ¦ L ¦ The mean value of $f(x)$ over $[a, b]$ is $m$. What is the mean value of $kf(x) + c$? ¦ $km + c$
# further:5.4
pfquad ¦ L ¦ The form of the partial fractions of $\frac{px^2 + qx + r}{(x + a)(x^2 + c)}$ ¦ $\frac{A}{x + a} + \frac{Bx + C}{x^2 + c}$
# further:5.5
darcsin ¦ B20 ¦ Differentiate $\arcsin x$ ¦ $\frac{1}{\sqrt{1 - x^2}}$
darccos ¦ B20 ¦ Differentiate $\arccos x$ ¦ $-\frac{1}{\sqrt{1 - x^2}}$
darctan ¦ B20 ¦ Differentiate $\arctan x$ ¦ $\frac{1}{1 + x^2}$
# further:5.6
iarcsin ¦ B21 ¦ $\int \frac{1}{\sqrt{a^2 - x^2}}\,dx$ ¦ $\arcsin\left(\frac{x}{a}\right) + c$
iarctan ¦ B21 ¦ $\int \frac{1}{a^2 + x^2}\,dx$ ¦ $\frac{1}{a}\arctan\left(\frac{x}{a}\right) + c$
subsin ¦ L ¦ Which substitution removes the root from $\sqrt{a^2 - x^2}$? ¦ $x = a\sin\theta$, because $a^2 - a^2\sin^2\theta = a^2\cos^2\theta$
subtan ¦ L ¦ Which trig substitution simplifies $a^2 + x^2$? ¦ $x = a\tan\theta$, because $a^2 + a^2\tan^2\theta = a^2\sec^2\theta$
# further:6.1
linevec ¦ L ¦ The vector equation of the line through $\mathbf{a}$ parallel to $\mathbf{b}$ ¦ $\mathbf{r} = \mathbf{a} + \lambda\mathbf{b}$
linecart ¦ B18 ¦ The Cartesian equation of the line through $(a_1, a_2, a_3)$ with direction $(b_1, b_2, b_3)$ ¦ $\frac{x - a_1}{b_1} = \frac{y - a_2}{b_2} = \frac{z - a_3}{b_3} = \lambda$
skew ¦ L? ¦ What are skew lines? ¦ Lines in 3D that are not parallel and do not meet.
# further:6.2
planevec ¦ B18 ¦ The vector equation of the plane through $\mathbf{a}$ and parallel to $\mathbf{b}$ and $\mathbf{c}$ ¦ $\mathbf{r} = \mathbf{a} + s\mathbf{b} + t\mathbf{c}$
planecart ¦ B18 ¦ The Cartesian equation of the plane through $\mathbf{a}$ with normal vector $(n_1, n_2, n_3)$ ¦ $n_1x + n_2y + n_3z + d = 0$, where $d = -\mathbf{a}\cdot\mathbf{n}$
# further:6.3
scalar ¦ L ¦ $\mathbf{a}\cdot\mathbf{b}$: in components, and with the angle $\theta$ ¦ $\mathbf{a}\cdot\mathbf{b} = a_1b_1 + a_2b_2 + a_3b_3$<br>$\mathbf{a}\cdot\mathbf{b} = |\mathbf{a}||\mathbf{b}|\cos\theta$
planedot ¦ L ¦ The scalar product equation of the plane through $\mathbf{a}$ perpendicular to $\mathbf{n}$ ¦ $\mathbf{r}\cdot\mathbf{n} = \mathbf{a}\cdot\mathbf{n}$, or $(\mathbf{r} - \mathbf{a})\cdot\mathbf{n} = 0$
angleline ¦ L ¦ The acute angle $\theta$ between lines with directions $\mathbf{b}_1$ and $\mathbf{b}_2$ ¦ $\cos\theta = \frac{|\mathbf{b}_1\cdot\mathbf{b}_2|}{|\mathbf{b}_1||\mathbf{b}_2|}$
angleplane ¦ L ¦ The acute angle $\theta$ between a line with direction $\mathbf{b}$ and a plane with normal $\mathbf{n}$ ¦ $\sin\theta = \frac{|\mathbf{b}\cdot\mathbf{n}|}{|\mathbf{b}||\mathbf{n}|}$
angleplanes ¦ L ¦ The acute angle $\theta$ between planes with normals $\mathbf{n}_1$ and $\mathbf{n}_2$ ¦ $\cos\theta = \frac{|\mathbf{n}_1\cdot\mathbf{n}_2|}{|\mathbf{n}_1||\mathbf{n}_2|}$
# further:6.4
perpdot ¦ L ¦ When are non-zero vectors $\mathbf{a}$ and $\mathbf{b}$ perpendicular? ¦ When $\mathbf{a}\cdot\mathbf{b} = 0$
# further:6.5
# further:6.5b
pointplane ¦ B18 ¦ The distance from $(\alpha, \beta, \gamma)$ to the plane $n_1x + n_2y + n_3z + d = 0$ ¦ $\frac{|n_1\alpha + n_2\beta + n_3\gamma + d|}{\sqrt{n_1^2 + n_2^2 + n_3^2}}$
pointline ¦ L? ¦ How do you find the shortest distance from a point $P$ to a line? ¦ Write a general point $Q$ on the line with $\lambda$. Solve $\overrightarrow{PQ}\cdot\mathbf{b} = 0$, where $\mathbf{b}$ is the direction of the line. Then find $|\overrightarrow{PQ}|$.
# further:7.1
polarxy ¦ L ¦ Change polar coordinates to $x$ and $y$. ¦ $x = r\cos\theta$<br>$y = r\sin\theta$
polarr ¦ L ¦ Change $x$ and $y$ to polar coordinates. ¦ $r = \sqrt{x^2 + y^2}$<br>$\tan\theta = \frac{y}{x}$, with a sketch to choose the quadrant
# further:7.2
polarcurves ¦ L ¦ Describe the polar curves $r = a$ and $\theta = \alpha$. ¦ $r = a$ is a circle with centre $O$ and radius $a$.<br>$\theta = \alpha$ is a half-line from $O$.
polarcos ¦ L ¦ Describe the polar curve $r = 2a\cos\theta$. ¦ A circle through $O$ with centre $(a, 0)$ and radius $a$
# further:7.3
polararea ¦ B17 ¦ The area enclosed by a polar curve ¦ $A = \frac{1}{2}\int r^2\,d\theta$
# further:7.3b
polartan ¦ L? ¦ Where is the tangent to a polar curve parallel to the initial line, and where is it perpendicular to it? ¦ Parallel: $\frac{dy}{d\theta} = 0$, with $y = r\sin\theta$<br>Perpendicular: $\frac{dx}{d\theta} = 0$, with $x = r\cos\theta$
# further:8.1
hypdefs ¦ L ¦ Define $\sinh x$ and $\cosh x$ with exponentials. ¦ $\sinh x = \frac{e^x - e^{-x}}{2}$<br>$\cosh x = \frac{e^x + e^{-x}}{2}$
tanhdef ¦ L ¦ Define $\tanh x$ with exponentials. ¦ $\tanh x = \frac{\sinh x}{\cosh x} = \frac{e^{2x} - 1}{e^{2x} + 1}$
hyprange ¦ L ¦ The ranges of $\sinh x$, $\cosh x$ and $\tanh x$ ¦ $\sinh x$: all real numbers<br>$\cosh x \ge 1$<br>$-1 < \tanh x < 1$
# further:8.2
dsinh ¦ L ¦ Differentiate $\sinh kx$ ¦ $k\cosh kx$
dcosh ¦ L ¦ Differentiate $\cosh kx$ ¦ $k\sinh kx$
dtanh ¦ B20 ¦ Differentiate $\tanh x$ ¦ $\operatorname{sech}^2 x$
isinh ¦ L ¦ $\int \sinh kx\,dx$ ¦ $\frac{1}{k}\cosh kx + c$
icosh ¦ L ¦ $\int \cosh kx\,dx$ ¦ $\frac{1}{k}\sinh kx + c$
itanh ¦ B21 ¦ $\int \tanh x\,dx$ ¦ $\ln(\cosh x) + c$
# further:8.3
invhypdom ¦ L ¦ The domains of $\operatorname{arsinh} x$, $\operatorname{arcosh} x$ and $\operatorname{artanh} x$ ¦ $\operatorname{arsinh} x$: all real $x$<br>$\operatorname{arcosh} x$: $x \ge 1$<br>$\operatorname{artanh} x$: $-1 < x < 1$
# further:8.4
arsinhln ¦ B19 ¦ $\operatorname{arsinh} x$ as a logarithm ¦ $\operatorname{arsinh} x = \ln(x + \sqrt{x^2 + 1})$
arcoshln ¦ B19 ¦ $\operatorname{arcosh} x$ as a logarithm ¦ $\operatorname{arcosh} x = \ln(x + \sqrt{x^2 - 1})$, for $x \ge 1$
artanhln ¦ B19 ¦ $\operatorname{artanh} x$ as a logarithm ¦ $\operatorname{artanh} x = \frac{1}{2}\ln\left(\frac{1 + x}{1 - x}\right)$, for $|x| < 1$
hyppyth ¦ B19 ¦ The identity that connects $\cosh^2 x$ and $\sinh^2 x$ ¦ $\cosh^2 x - \sinh^2 x \equiv 1$
hypdouble ¦ B19 ¦ $\sinh 2x$ and $\cosh 2x$ ¦ $\sinh 2x \equiv 2\sinh x\cosh x$<br>$\cosh 2x \equiv \cosh^2 x + \sinh^2 x$
sechid ¦ L ¦ The identity that connects $\operatorname{sech}^2 x$ and $\tanh^2 x$ ¦ $\operatorname{sech}^2 x \equiv 1 - \tanh^2 x$
osborn ¦ L? ¦ Osborn's rule ¦ To get a hyperbolic identity from a trig identity, change $\sin$ to $\sinh$ and $\cos$ to $\cosh$, and change the sign of each product of two $\sinh$ terms.
# further:8.5
darsinh ¦ B20 ¦ Differentiate $\operatorname{arsinh} x$ ¦ $\frac{1}{\sqrt{1 + x^2}}$
darcosh ¦ B20 ¦ Differentiate $\operatorname{arcosh} x$ ¦ $\frac{1}{\sqrt{x^2 - 1}}$
iarsinh ¦ B21 ¦ $\int \frac{1}{\sqrt{a^2 + x^2}}\,dx$ ¦ $\operatorname{arsinh}\left(\frac{x}{a}\right) + c$
iarcosh ¦ B21 ¦ $\int \frac{1}{\sqrt{x^2 - a^2}}\,dx$, for $x > a$ ¦ $\operatorname{arcosh}\left(\frac{x}{a}\right) + c$
# further:9.1
intfactor ¦ L ¦ The integrating factor for $\frac{dy}{dx} + P(x)y = Q(x)$ ¦ $I = e^{\int P(x)\,dx}$
iftimes ¦ L ¦ You multiply $\frac{dy}{dx} + P(x)y = Q(x)$ by the integrating factor $I$. What do you get? ¦ $\frac{d}{dx}(Iy) = IQ(x)$, so $Iy = \int IQ(x)\,dx$
# further:9.2
gensol ¦ L? ¦ What is the difference between a general solution and a particular solution? ¦ A general solution has arbitrary constants and gives a family of curves. A particular solution uses given conditions to find the constants.
# further:9.3
inflow ¦ L? ¦ A tank holds $x$ grams of salt. Write a differential equation for $x$ in words. ¦ $\frac{dx}{dt} = \text{rate in} - \text{rate out}$<br>Rate out = concentration in the tank × flow out.
# further:9.4
auxeq ¦ L ¦ The auxiliary equation of $a\frac{d^2y}{dx^2} + b\frac{dy}{dx} + cy = 0$ ¦ $am^2 + bm + c = 0$
auxreal ¦ L ¦ The auxiliary equation has two different real roots $m_1$ and $m_2$. Write the general solution. ¦ $y = Ae^{m_1x} + Be^{m_2x}$
auxequal ¦ L ¦ The auxiliary equation has one repeated root $m$. Write the general solution. ¦ $y = (A + Bx)e^{mx}$
auxcomplex ¦ L ¦ The auxiliary equation has roots $p \pm qi$. Write the general solution. ¦ $y = e^{px}(A\cos qx + B\sin qx)$
# further:9.5
cfpi ¦ L? ¦ The general solution of $a\frac{d^2y}{dx^2} + b\frac{dy}{dx} + cy = f(x)$ ¦ $y = \text{complementary function} + \text{particular integral}$<br>The complementary function solves the equation with $0$ on the right.
pipoly ¦ L? ¦ Which trial function do you use when $f(x)$ is linear, and when it is quadratic? ¦ Linear: $y = \lambda + \mu x$<br>Quadratic: $y = \lambda + \mu x + \nu x^2$
piexp ¦ L? ¦ Which trial function do you use when $f(x) = ke^{px}$? ¦ $y = \lambda e^{px}$
pitrig ¦ L? ¦ Which trial function do you use when $f(x) = m\cos\omega x + n\sin\omega x$? ¦ $y = \lambda\cos\omega x + \mu\sin\omega x$. Use both terms, even if $f(x)$ has only one.
piclash ¦ L? ¦ The usual trial function is already in the complementary function. What do you do? ¦ Multiply the trial function by $x$. If that is also in the complementary function, multiply by $x$ again.
# further:9.6
auxdisc ¦ L ¦ How does the discriminant of $am^2 + bm + c = 0$ decide the form of the solution? ¦ $b^2 - 4ac > 0$: two exponentials<br>$b^2 - 4ac = 0$: $(A + Bx)e^{mx}$<br>$b^2 - 4ac < 0$: $e^{px}(A\cos qx + B\sin qx)$
# further:9.7
shmdef ¦ L ¦ The equation of simple harmonic motion ¦ $\ddot{x} = -\omega^2x$
shmv ¦ L ¦ Simple harmonic motion: $v^2$ in terms of $x$ ¦ $v^2 = \omega^2(a^2 - x^2)$
shmperiod ¦ L ¦ Simple harmonic motion: the period ¦ $T = \frac{2\pi}{\omega}$
shmx ¦ L ¦ Simple harmonic motion with amplitude $a$: $x$ in terms of $t$, starting at the end and starting at the centre ¦ From the end: $x = a\cos\omega t$<br>From the centre: $x = a\sin\omega t$
shmmax ¦ L ¦ Simple harmonic motion: the greatest speed and the greatest acceleration ¦ Greatest speed: $a\omega$, at the centre<br>Greatest acceleration: $a\omega^2$, at the ends
# further:9.8
damping ¦ L ¦ $\ddot{x} + k\dot{x} + \omega^2x = 0$. When is the damping heavy, critical and light? ¦ Heavy: $k^2 > 4\omega^2$<br>Critical: $k^2 = 4\omega^2$<br>Light: $k^2 < 4\omega^2$, and the particle oscillates.
# further:9.9
coupled ¦ L? ¦ How do you solve a pair of coupled first order equations in $x$ and $y$? ¦ Make $y$ the subject of the first equation and differentiate it. Substitute both into the second equation to get one second order equation in $x$. Solve it, then find $y$.
# fm1:1.1
momentum ¦ L ¦ The momentum of a mass $m$ with velocity $v$ ¦ $mv$
impulse ¦ L ¦ Impulse: from the change of momentum, and from a constant force ¦ $I = mv - mu$<br>$I = Ft$
consmom ¦ L ¦ Conservation of momentum for two particles ¦ $m_1u_1 + m_2u_2 = m_1v_1 + m_2v_2$<br>True when no external impulse acts. Choose a positive direction first.
# fm1:1.2
impvec ¦ L ¦ Impulse as a vector ¦ $\mathbf{I} = m\mathbf{v} - m\mathbf{u}$
# fm1:2.1
ke ¦ L ¦ Kinetic energy ¦ $\frac{1}{2}mv^2$
gpe ¦ L ¦ Gravitational potential energy ¦ $mgh$, where $h$ is the height above a fixed level
workdone ¦ L ¦ The work done by a constant force $F$ that acts at an angle $\theta$ to the direction of motion, over a distance $d$ ¦ $Fd\cos\theta$
workenergy ¦ L? ¦ State the work-energy principle. ¦ The change in the total energy of a particle equals the work done on it by the external forces, other than its weight. Work against resistance reduces the energy.
# fm1:2.1b
power ¦ L ¦ The power of an engine with driving force $F$ at speed $v$ ¦ $P = Fv$
maxspeed ¦ L? ¦ What is true when a vehicle moves at its greatest speed? ¦ The acceleration is $0$, so the driving force $\frac{P}{v}$ balances all the resistances.
# fm1:3.1
hooke ¦ L ¦ Hooke's law for a string with natural length $l$ and modulus of elasticity $\lambda$ ¦ $T = \frac{\lambda x}{l}$, where $x$ is the extension
# fm1:3.2
epe ¦ L ¦ The energy stored in a string or spring ¦ $\frac{\lambda x^2}{2l}$
# fm1:4.1
restitution ¦ L? ¦ Newton's law of restitution for a direct impact ¦ $e = \frac{\text{speed of separation}}{\text{speed of approach}} = \frac{v_2 - v_1}{u_1 - u_2}$
erange ¦ L? ¦ Which values can $e$ take, and what do the ends mean? ¦ $0 \le e \le 1$<br>$e = 1$: perfectly elastic, no kinetic energy is lost.<br>$e = 0$: the particles stay together.
# fm1:4.2
wall ¦ L ¦ A ball hits a smooth wall at right angles with speed $u$. Find its speed after the impact. ¦ $eu$
bounce ¦ L ¦ A ball falls from height $h$ on to a smooth floor. How high does it bounce? ¦ $e^2h$
# fm1:5.1
obliquewall ¦ L? ¦ A smooth sphere hits a smooth wall at an angle. What happens to its velocity? ¦ Parallel to the wall: no change.<br>Perpendicular to the wall: reversed and multiplied by $e$.
obliquespheres ¦ L? ¦ Two smooth spheres collide at an angle. What happens to their velocities? ¦ Along the line of centres: use conservation of momentum and Newton's law of restitution.<br>Perpendicular to it: no change for each sphere.
# fm1:5.2
twowalls ¦ L ¦ A sphere hits a smooth wall and then a second smooth wall at right angles to the first. Both have the same $e$. How are the first and the last velocity connected? ¦ $\mathbf{v} = -e\mathbf{u}$. The paths are parallel, in opposite directions.
# d1:1.1
algorithm ¦ L? ¦ What is an algorithm? ¦ A finite sequence of clear steps that solves a problem.
algorder ¦ L? ¦ What does the order of an algorithm tell you? ¦ How the number of steps grows with the size of the problem $n$. For order $n^2$, twice the size takes about four times as long.
# d1:1.2
binlower ¦ L ¦ The lower bound for the number of bins ¦ $\frac{\text{total size of the items}}{\text{size of one bin}}$, rounded up
firstfit ¦ L? ¦ The difference between first-fit and first-fit decreasing bin packing ¦ First-fit: take the items in the given order and put each one in the first bin where it fits.<br>First-fit decreasing: put the items in decreasing order first, then use first-fit.
fullbin ¦ L? ¦ What is full-bin packing? Give one advantage and one disadvantage. ¦ Look for groups of items that fill a bin exactly, then use first-fit for the rest.<br>Advantage: it usually gives a good solution.<br>Disadvantage: it is hard to do with many items.
# d1:1.2b
bubble ¦ L? ¦ Describe a bubble sort. ¦ Compare each pair of neighbours from the start and swap them if they are in the wrong order. Repeat passes until there is a pass with no swaps.
bubblecount ¦ L ¦ The greatest number of comparisons in a bubble sort of $n$ items ¦ $\frac{1}{2}n(n - 1)$
quicksort ¦ L? ¦ Describe a quick sort. ¦ Choose the middle item of the list as the pivot (the right one of two). Write the smaller items before it and the larger ones after it, and keep their order. Repeat for each part until every item has been a pivot.
# d1:1.3
graphwords ¦ L? ¦ What are a walk, a trail, a path and a cycle in a graph? ¦ Walk: a route along arcs from node to node.<br>Trail: a walk with no repeated arc.<br>Path: a walk with no repeated node.<br>Cycle: a closed path. The end is the start, and no other node is repeated.
degree ¦ L? ¦ What is the degree (valency) of a node? ¦ The number of arcs that meet at the node.
handshake ¦ L ¦ How are the degrees of the nodes and the number of arcs connected? ¦ $\text{sum of degrees} = 2 \times \text{number of arcs}$<br>So the number of odd nodes is always even.
treedef ¦ L ¦ What is a tree, and how many arcs does it have with $n$ nodes? ¦ A connected graph with no cycles. It has $n - 1$ arcs.
completegraph ¦ L ¦ What is the complete graph $K_n$, and how many arcs does it have? ¦ Every pair of its $n$ nodes is joined by one arc. It has $\frac{1}{2}n(n - 1)$ arcs.
eulerian ¦ L? ¦ When is a connected graph Eulerian, and when is it semi-Eulerian? ¦ Eulerian: every node has an even degree. A trail can use every arc once and end at its start.<br>Semi-Eulerian: exactly two nodes have an odd degree. The trail starts at one and ends at the other.
isomorphic ¦ L? ¦ What are isomorphic graphs? ¦ Graphs that show the same information but may be drawn differently. The nodes can be matched so that the arcs match too.
planar ¦ L? ¦ What is a planar graph? ¦ A graph that can be drawn in a plane so that no arcs cross, except at nodes.
# d1:1.4
hamcycle ¦ L? ¦ What is a Hamiltonian cycle? ¦ A cycle that visits every node of the graph exactly once and returns to the start.
planarity ¦ L? ¦ The first step of the planarity algorithm ¦ Find a Hamiltonian cycle and draw it as a polygon. The other arcs go inside or outside, and arcs that cross must be on different sides.
# d1:2.1
spanning ¦ L? ¦ What is a minimum spanning tree? ¦ A tree that includes every node of the network and has the smallest possible total weight.
kruskal ¦ L? ¦ Describe Kruskal's algorithm. ¦ Put the arcs in order of weight. Start with the smallest. Add the next arc each time, unless it makes a cycle. Stop when all the nodes are connected.
prim ¦ L? ¦ Describe Prim's algorithm. ¦ Start at any node. Each time, add the arc of least weight that joins a node in the tree to a node that is not in the tree. Stop when all the nodes are connected.
primkruskal ¦ L? ¦ Give two differences between Prim's and Kruskal's algorithms. ¦ 1. Prim's tree is always connected while it grows, so you do not check for cycles.<br>2. Prim's algorithm works directly on a distance matrix. Kruskal's needs the arcs in order first.
# d1:2.2
dijkstra ¦ L? ¦ What does Dijkstra's algorithm find, and when does it not work? ¦ The shortest path from one start node to the other nodes. It does not work with negative weights.
dijkstralabel ¦ L? ¦ In Dijkstra's algorithm, which node gets the next final value? ¦ The node with the smallest working value that does not have a final value yet.
# d1:2.2b
floyd ¦ L? ¦ What does Floyd's algorithm find? ¦ The shortest distance between every pair of nodes. It also gives a route table to find the paths.
# d1:3.1
inspection ¦ L? ¦ Route inspection: what do you do when all nodes are even, and when there are odd nodes? ¦ All even: the length is the total weight of the arcs.<br>Odd nodes: pair them in the way with the least total distance, and repeat those paths.
oddpairs ¦ L ¦ In how many ways can you pair four odd nodes? ¦ $3$ ways
inspectionends ¦ L? ¦ Route inspection where the start and the end can be different: what changes with four odd nodes? ¦ Repeat only one path: the shortest one between any two of the odd nodes. Start and finish at the other two odd nodes.
# d1:3.2
tsp ¦ L? ¦ The difference between the practical and the classical travelling salesman problem ¦ Practical: visit every node at least once and return to the start.<br>Classical: visit every node exactly once and return to the start.
tspupper ¦ L? ¦ Two ways to find an upper bound for the travelling salesman problem ¦ 1. Twice the weight of the minimum spanning tree, made better with short cuts.<br>2. The nearest neighbour algorithm. The smallest upper bound is the best one.
nearest ¦ L? ¦ Describe the nearest neighbour algorithm. ¦ Start at a node. Each time, go to the nearest node that you have not visited. When all are visited, go back directly to the start.
tsplower ¦ L? ¦ How do you find a lower bound for the travelling salesman problem? ¦ Delete one node and its arcs. Find the minimum spanning tree of the rest, and add the two shortest arcs from the deleted node. The largest lower bound is the best one.
# d1:4.1
dummy ¦ L? ¦ Give two reasons for a dummy activity. ¦ 1. To show that an activity depends on only some of the activities that end at an event.<br>2. So that two activities do not share both their start event and their end event.
# d1:4.2
arcnetwork ¦ L? ¦ What do the arcs and the nodes show in an activity network (activity on arc)? ¦ Arcs: the activities, with their durations as weights<br>Nodes: the events, where some activities end and others can start
# d1:4.3
earlylate ¦ L? ¦ How do you find the early and the late event times? ¦ Early: go forwards and take the largest total.<br>Late: go backwards from the end and take the smallest value.
criticalact ¦ L? ¦ What is a critical activity? ¦ An activity with no float. If it takes longer, the whole project takes longer.
workers ¦ L ¦ The lower bound for the number of workers ¦ $\frac{\text{sum of all the activity times}}{\text{critical time of the project}}$, rounded up
# d1:4.4
totalfloat ¦ L? ¦ The total float of an activity ¦ $\text{latest finish time} - \text{duration} - \text{earliest start time}$
# d1:4.5
levelling ¦ L? ¦ What is resource levelling? ¦ You move activities within their float so that the number of workers at any time stays inside a limit, or is as even as possible.
# d1:4.6
schedule ¦ L? ¦ How do you schedule activities for the smallest number of workers? ¦ Draw the critical activities first, for one worker. Then give each other activity to the first worker who is free, inside its float. Never start an activity before the ones it depends on are finished.
# d1:5.1
slack ¦ L? ¦ What are slack and surplus variables? ¦ Slack: added to the smaller side of a $\le$ constraint to make an equation.<br>Surplus: subtracted from the larger side of a $\ge$ constraint to make an equation.<br>Both are $\ge 0$.
artificial ¦ L? ¦ What is an artificial variable, and why do you need one? ¦ A variable $\ge 0$ that is added to a $\ge$ or an $=$ constraint. It gives a first basic feasible solution, and it must be $0$ in the final solution.
# d1:5.2
feasible ¦ L? ¦ What is the feasible region? ¦ The set of points that satisfy all the constraints, including the non-negativity constraints.
optimalvertex ¦ L? ¦ Where is the optimal solution of a linear programming problem? ¦ At a vertex of the feasible region, or along an edge between two vertices.
# d1:5.3
simplexpivot ¦ L? ¦ How do you choose the pivot in the simplex algorithm? ¦ Column: the most negative value in the objective row.<br>Row: the smallest value of $\theta = \frac{\text{value}}{\text{entry in the pivot column}}$, for positive entries only.
simplexstop ¦ L? ¦ When is a simplex tableau optimal (for a maximum)? ¦ When there are no negative values in the objective row.
# d1:5.4
twostage ¦ L? ¦ What happens in the two stages of two-stage simplex? ¦ Stage 1: minimise the sum of the artificial variables. If it reaches $0$, there is a feasible solution.<br>Stage 2: remove the artificial variables and optimise the original objective.
bigm ¦ L? ¦ What is the big-M method? ¦ Subtract $M$ times each artificial variable from the objective that you maximise. $M$ is a very large number, so the artificial variables become $0$.
`;
