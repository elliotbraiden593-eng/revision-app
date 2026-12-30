// Flashcards for Pure Mathematics. One card on each line: id ¦ label ¦ front ¦ back.
// Label: L = learn this (not in the Pearson formulae booklet), B6 = in the booklet on page 6. A ? means that no second method can check it, so it is "Unreviewed" until the owner approves it.
export const PURE = String.raw`
# pure:1.1
deduct ¦ L? ¦ What is proof by deduction? ¦ You start from facts that are known to be true. You use logical steps to reach the statement.
exhaust ¦ L? ¦ What is proof by exhaustion? ¦ You split the statement into a finite number of cases that cover every possibility. You prove each case.
counterex ¦ L? ¦ How do you use a counter-example? ¦ You give one example where the statement is false. One example is enough to disprove the statement.
evenodd ¦ L ¦ How do you write any even number and any odd number in a proof? ¦ Even: $2n$<br>Odd: $2n + 1$<br>where $n$ is an integer.
# pure:1.1b
contradict ¦ L? ¦ What are the steps in proof by contradiction? ¦ 1. Assume that the statement is false.<br>2. Use logical steps to reach something impossible.<br>3. Say that the assumption was wrong, so the statement is true.
rational ¦ L? ¦ How do you write a rational number at the start of a proof by contradiction? ¦ $\frac{a}{b}$, where $a$ and $b$ are integers with no common factors and $b \ne 0$.
# pure:2.1
idxmul ¦ L ¦ $a^x \times a^y$ ¦ $a^x \times a^y = a^{x+y}$
idxdiv ¦ L ¦ $a^x \div a^y$ ¦ $a^x \div a^y = a^{x-y}$
idxpow ¦ L ¦ $(a^x)^y$ ¦ $(a^x)^y = a^{xy}$
idxneg ¦ L ¦ $a^{-n}$ as a fraction ¦ $a^{-n} = \frac{1}{a^n}$
idxzero ¦ L ¦ $a^0$, for $a \ne 0$ ¦ $a^0 = 1$
idxfrac ¦ L ¦ $a^{\frac{m}{n}}$ as a root ¦ $a^{\frac{m}{n}} = \sqrt[n]{a^m}$
# pure:2.2
surdmul ¦ L ¦ Write $\sqrt{a}\,\sqrt{b}$ and $\frac{\sqrt{a}}{\sqrt{b}}$ as one root. ¦ $\sqrt{a}\,\sqrt{b} = \sqrt{ab}$<br>$\frac{\sqrt{a}}{\sqrt{b}} = \sqrt{\frac{a}{b}}$
rationalise ¦ L ¦ How do you rationalise the denominator of $\frac{1}{a + \sqrt{b}}$? ¦ Multiply the top and the bottom by $a - \sqrt{b}$:<br>$\frac{1}{a + \sqrt{b}} = \frac{a - \sqrt{b}}{a^2 - b}$
# pure:2.3
quadform ¦ L ¦ The roots of $ax^2 + bx + c = 0$ ¦ $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}$
disc2 ¦ L ¦ When does $ax^2 + bx + c = 0$ have two different real roots? ¦ When $b^2 - 4ac > 0$
disc1 ¦ L ¦ When does $ax^2 + bx + c = 0$ have equal roots? ¦ When $b^2 - 4ac = 0$
disc0 ¦ L ¦ When does $ax^2 + bx + c = 0$ have no real roots? ¦ When $b^2 - 4ac < 0$
square ¦ L ¦ Complete the square: $x^2 + bx + c$ ¦ $x^2 + bx + c = \left(x + \frac{b}{2}\right)^2 - \frac{b^2}{4} + c$
vertex ¦ L ¦ The turning point of $y = a(x - p)^2 + q$ ¦ $(p, q)$
diffsq ¦ L ¦ Factorise $a^2 - b^2$ ¦ $a^2 - b^2 = (a + b)(a - b)$
# pure:2.4
simlinquad ¦ L? ¦ How do you solve a linear and a quadratic equation together? ¦ Make $x$ or $y$ the subject of the linear equation. Substitute it into the quadratic equation and solve. Then find the other letter for each solution, and give the solutions in pairs.
simdisc ¦ L? ¦ You substitute a line into a curve and get a quadratic equation. What does its discriminant tell you? ¦ $b^2 - 4ac > 0$: they meet at two points.<br>$b^2 - 4ac = 0$: the line is a tangent.<br>$b^2 - 4ac < 0$: they do not meet.
# pure:2.5
ineqin ¦ L ¦ Solve $(x - a)(x - b) < 0$, where $a < b$. ¦ $a < x < b$
ineqout ¦ L ¦ Solve $(x - a)(x - b) > 0$, where $a < b$. ¦ $x < a$ or $x > b$
ineqneg ¦ L? ¦ What must you do when you multiply or divide an inequality by a negative number? ¦ Reverse the inequality sign.
# pure:2.6
factorthm ¦ L ¦ State the factor theorem. ¦ If $f(a) = 0$, then $(x - a)$ is a factor of $f(x)$. If $(x - a)$ is a factor of $f(x)$, then $f(a) = 0$.
factorthm2 ¦ L ¦ $(ax - b)$ is a factor of $f(x)$. Which value of $f$ is $0$? ¦ $f\left(\frac{b}{a}\right) = 0$
# pure:2.7
propdirect ¦ L? ¦ $y$ is proportional to $x^n$. Write an equation. ¦ $y = kx^n$, where $k$ is a constant.
propinv ¦ L? ¦ $y$ is inversely proportional to $x$. Write an equation and name the asymptotes of its graph. ¦ $y = \frac{k}{x}$. The asymptotes are $x = 0$ and $y = 0$.
# pure:2.7b
modulus ¦ L ¦ Write $|x|$ without modulus signs. ¦ $x$ when $x \ge 0$<br>$-x$ when $x < 0$
# pure:2.8
fg ¦ L? ¦ What does $fg(x)$ mean? ¦ $fg(x) = f(g(x))$. Do $g$ first, then $f$.
invexist ¦ L? ¦ When does a function have an inverse? ¦ When it is one-to-one: each output comes from exactly one input.
invgraph ¦ L ¦ How are the graphs of $y = f(x)$ and $y = f^{-1}(x)$ connected? ¦ Each one is the reflection of the other in the line $y = x$.
invdomain ¦ L? ¦ The domain and the range of $f^{-1}$ ¦ The domain of $f^{-1}$ is the range of $f$.<br>The range of $f^{-1}$ is the domain of $f$.
# pure:2.9
trup ¦ L ¦ What does $y = f(x) + a$ do to the graph of $y = f(x)$? ¦ A translation by $\begin{pmatrix} 0 \\ a \end{pmatrix}$
trleft ¦ L ¦ What does $y = f(x + a)$ do to the graph of $y = f(x)$? ¦ A translation by $\begin{pmatrix} -a \\ 0 \end{pmatrix}$
trstrety ¦ L ¦ What does $y = af(x)$ do to the graph of $y = f(x)$? ¦ A stretch parallel to the $y$-axis with scale factor $a$
trstretx ¦ L ¦ What does $y = f(ax)$ do to the graph of $y = f(x)$? ¦ A stretch parallel to the $x$-axis with scale factor $\frac{1}{a}$
trflipx ¦ L ¦ What does $y = -f(x)$ do to the graph of $y = f(x)$? ¦ A reflection in the $x$-axis
trflipy ¦ L ¦ What does $y = f(-x)$ do to the graph of $y = f(x)$? ¦ A reflection in the $y$-axis
# pure:2.10
pfdistinct ¦ L ¦ The form of the partial fractions of $\frac{px + q}{(x + a)(x + b)}$ ¦ $\frac{A}{x + a} + \frac{B}{x + b}$
pfrepeat ¦ L ¦ The form of the partial fractions of $\frac{px^2 + qx + r}{(x + a)(x + b)^2}$ ¦ $\frac{A}{x + a} + \frac{B}{x + b} + \frac{C}{(x + b)^2}$
pfdivide ¦ L? ¦ When must you divide before you use partial fractions? ¦ When the degree of the top is equal to or greater than the degree of the bottom.
# pure:3.1
gradient ¦ L ¦ The gradient of the line through $(x_1, y_1)$ and $(x_2, y_2)$ ¦ $m = \frac{y_2 - y_1}{x_2 - x_1}$
line ¦ L ¦ The equation of the line with gradient $m$ through $(x_1, y_1)$ ¦ $y - y_1 = m(x - x_1)$
perpgrad ¦ L ¦ When are lines with gradients $m_1$ and $m_2$ perpendicular? ¦ When $m_1 m_2 = -1$
midpoint ¦ L ¦ The midpoint of $(x_1, y_1)$ and $(x_2, y_2)$ ¦ $\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)$
distance ¦ L ¦ The distance between $(x_1, y_1)$ and $(x_2, y_2)$ ¦ $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$
# pure:3.2
circle ¦ L ¦ The equation of the circle with centre $(a, b)$ and radius $r$ ¦ $(x - a)^2 + (y - b)^2 = r^2$
circlegen ¦ L ¦ The centre and the radius of $x^2 + y^2 + 2fx + 2gy + c = 0$ ¦ Centre: $(-f, -g)$<br>Radius: $\sqrt{f^2 + g^2 - c}$
tanradius ¦ L ¦ What is the angle between a tangent and the radius at the point of contact? ¦ $90^\circ$
semicircle ¦ L ¦ $AB$ is a diameter and $P$ is another point on the circle. What is angle $APB$? ¦ $90^\circ$
chordbisect ¦ L ¦ What does the perpendicular from the centre of a circle do to a chord? ¦ It bisects the chord.
# pure:3.3
paramcircle ¦ L ¦ Parametric equations of the circle with centre $(a, b)$ and radius $r$ ¦ $x = a + r\cos t$<br>$y = b + r\sin t$
# pure:4.1
binom ¦ B5 ¦ The expansion of $(a + b)^n$ for a positive integer $n$: the first three terms and the general term ¦ $(a + b)^n = a^n + \binom{n}{1}a^{n-1}b + \binom{n}{2}a^{n-2}b^2 + \dots$<br>General term: $\binom{n}{r}a^{n-r}b^r$
ncr ¦ B5 ¦ $\binom{n}{r}$ in factorials ¦ $\binom{n}{r} = \frac{n!}{r!(n - r)!}$
# pure:4.1b
binomrat ¦ B5 ¦ The expansion of $(1 + x)^n$ when $n$ is not a positive integer, up to $x^3$ ¦ $1 + nx + \frac{n(n - 1)}{2!}x^2 + \frac{n(n - 1)(n - 2)}{3!}x^3 + \dots$
binomvalid ¦ B5 ¦ When is the expansion of $(1 + x)^n$ valid, if $n$ is not a positive integer? ¦ When $|x| < 1$
binomfactor ¦ L ¦ What do you do first to expand $(a + bx)^n$ when $n$ is not a positive integer? ¦ Take out $a^n$:<br>$(a + bx)^n = a^n\left(1 + \frac{bx}{a}\right)^n$
binomrange ¦ L ¦ When is the expansion of $(a + bx)^n$ valid, if $n$ is not a positive integer? ¦ When $|x| < \left|\frac{a}{b}\right|$
# pure:4.2
seqinc ¦ L? ¦ What is an increasing sequence? ¦ A sequence where $u_{n+1} > u_n$ for all $n$.
seqper ¦ L? ¦ What is a periodic sequence, and what is its order? ¦ A sequence whose terms repeat in a cycle: $u_{n+k} = u_n$ for all $n$. The order is the smallest such $k$.
# pure:4.3
sigmaconst ¦ L ¦ $\sum_{r=1}^{n} k$, where $k$ is a constant ¦ $kn$
sigmasplit ¦ L ¦ Write $\sum_{r=m}^{n} u_r$ with two sums that start at $1$. ¦ $\sum_{r=1}^{n} u_r - \sum_{r=1}^{m-1} u_r$
# pure:4.4
apterm ¦ L ¦ Term $n$ of an arithmetic sequence ¦ $u_n = a + (n - 1)d$
apsum ¦ B5 ¦ The sum of the first $n$ terms of an arithmetic series: two forms ¦ $S_n = \frac{1}{2}n(a + l)$<br>$S_n = \frac{1}{2}n[2a + (n - 1)d]$
approof ¦ L? ¦ How do you prove the formula for the sum of an arithmetic series? ¦ Write $S_n$ from first term to last, and again from last to first. Add them: there are $n$ pairs, and each one is $2a + (n - 1)d$. Then divide by $2$.
# pure:4.5
gpterm ¦ L ¦ Term $n$ of a geometric sequence ¦ $u_n = ar^{n-1}$
gpsum ¦ B5 ¦ The sum of the first $n$ terms of a geometric series ¦ $S_n = \frac{a(1 - r^n)}{1 - r}$
gpinf ¦ B5 ¦ The sum to infinity of a geometric series ¦ $S_\infty = \frac{a}{1 - r}$
gpconv ¦ B5 ¦ When does a geometric series converge? ¦ When $|r| < 1$
gpproof ¦ L? ¦ How do you prove the formula for the sum of a geometric series? ¦ Write $S_n$ and $rS_n$, one under the other. Subtract: all the middle terms cancel, so $S_n - rS_n = a - ar^n$. Then divide by $1 - r$.
# pure:5.1
sinerule ¦ L ¦ The sine rule ¦ $\frac{a}{\sin A} = \frac{b}{\sin B} = \frac{c}{\sin C}$
cosrule ¦ L ¦ The cosine rule, to find a side ¦ $a^2 = b^2 + c^2 - 2bc\cos A$
cosruleangle ¦ L ¦ The cosine rule, to find an angle ¦ $\cos A = \frac{b^2 + c^2 - a^2}{2bc}$
triarea ¦ L ¦ The area of a triangle from two sides and the angle between them ¦ $\text{Area} = \frac{1}{2}ab\sin C$
# pure:5.1b
radian ¦ L ¦ $180^\circ$ in radians ¦ $180^\circ = \pi$
arc ¦ L ¦ The length of an arc with radius $r$ and angle $\theta$ in radians ¦ $s = r\theta$
sector ¦ L ¦ The area of a sector with radius $r$ and angle $\theta$ in radians ¦ $A = \frac{1}{2}r^2\theta$
segment ¦ L ¦ The area of a segment with radius $r$ and angle $\theta$ in radians ¦ $A = \frac{1}{2}r^2(\theta - \sin\theta)$
# pure:5.2
smallsin ¦ B6 ¦ $\sin\theta$ and $\tan\theta$ when $\theta$ is small and in radians ¦ $\sin\theta \approx \theta$<br>$\tan\theta \approx \theta$
smallcos ¦ B6 ¦ $\cos\theta$ when $\theta$ is small and in radians ¦ $\cos\theta \approx 1 - \frac{\theta^2}{2}$
# pure:5.3
exactsin ¦ L ¦ The exact values of $\sin 30^\circ$, $\sin 45^\circ$ and $\sin 60^\circ$ ¦ $\sin 30^\circ = \frac{1}{2}$<br>$\sin 45^\circ = \frac{\sqrt{2}}{2}$<br>$\sin 60^\circ = \frac{\sqrt{3}}{2}$
exactcos ¦ L ¦ The exact values of $\cos 30^\circ$, $\cos 45^\circ$ and $\cos 60^\circ$ ¦ $\cos 30^\circ = \frac{\sqrt{3}}{2}$<br>$\cos 45^\circ = \frac{\sqrt{2}}{2}$<br>$\cos 60^\circ = \frac{1}{2}$
exacttan ¦ L ¦ The exact values of $\tan 30^\circ$, $\tan 45^\circ$ and $\tan 60^\circ$ ¦ $\tan 30^\circ = \frac{1}{\sqrt{3}}$<br>$\tan 45^\circ = 1$<br>$\tan 60^\circ = \sqrt{3}$
symsin ¦ L ¦ Which other angle between $0^\circ$ and $360^\circ$ has the same sine as $\theta$? ¦ $\sin(180^\circ - \theta) = \sin\theta$
symcos ¦ L ¦ Which other angle between $0^\circ$ and $360^\circ$ has the same cosine as $\theta$? ¦ $\cos(360^\circ - \theta) = \cos\theta$
symtan ¦ L ¦ The period of $\tan\theta$, and what it says about solutions ¦ The period is $180^\circ$, so solutions are $180^\circ$ apart:<br>$\tan(\theta + 180^\circ) = \tan\theta$
negangle ¦ L ¦ $\sin(-\theta)$, $\cos(-\theta)$ and $\tan(-\theta)$ ¦ $\sin(-\theta) = -\sin\theta$<br>$\cos(-\theta) = \cos\theta$<br>$\tan(-\theta) = -\tan\theta$
cofunc ¦ L ¦ $\sin(90^\circ - \theta)$ and $\cos(90^\circ - \theta)$ ¦ $\sin(90^\circ - \theta) = \cos\theta$<br>$\cos(90^\circ - \theta) = \sin\theta$
# pure:5.4
secdef ¦ L ¦ Define $\sec\theta$, $\operatorname{cosec}\theta$ and $\cot\theta$. ¦ $\sec\theta = \frac{1}{\cos\theta}$<br>$\operatorname{cosec}\theta = \frac{1}{\sin\theta}$<br>$\cot\theta = \frac{1}{\tan\theta}$
arcsinrange ¦ L ¦ The domain and the range of $\arcsin x$ ¦ Domain: $-1 \le x \le 1$<br>Range: $-\frac{\pi}{2} \le \arcsin x \le \frac{\pi}{2}$
arccosrange ¦ L ¦ The domain and the range of $\arccos x$ ¦ Domain: $-1 \le x \le 1$<br>Range: $0 \le \arccos x \le \pi$
arctanrange ¦ L ¦ The domain and the range of $\arctan x$ ¦ Domain: all real $x$<br>Range: $-\frac{\pi}{2} < \arctan x < \frac{\pi}{2}$
# pure:5.5
tanid ¦ L ¦ $\tan\theta$ in terms of $\sin\theta$ and $\cos\theta$ ¦ $\tan\theta \equiv \frac{\sin\theta}{\cos\theta}$
pyth ¦ L ¦ The identity that connects $\sin^2 A$ and $\cos^2 A$ ¦ $\sin^2 A + \cos^2 A \equiv 1$
pythsec ¦ L ¦ The identity that connects $\sec^2 A$ and $\tan^2 A$ ¦ $\sec^2 A \equiv 1 + \tan^2 A$
pythcosec ¦ L ¦ The identity that connects $\operatorname{cosec}^2 A$ and $\cot^2 A$ ¦ $\operatorname{cosec}^2 A \equiv 1 + \cot^2 A$
# pure:5.6
sinadd ¦ B6 ¦ $\sin(A + B)$ and $\sin(A - B)$ ¦ $\sin(A + B) \equiv \sin A\cos B + \cos A\sin B$<br>$\sin(A - B) \equiv \sin A\cos B - \cos A\sin B$
cosadd ¦ B6 ¦ $\cos(A + B)$ and $\cos(A - B)$ ¦ $\cos(A + B) \equiv \cos A\cos B - \sin A\sin B$<br>$\cos(A - B) \equiv \cos A\cos B + \sin A\sin B$
tanadd ¦ B6 ¦ $\tan(A + B)$ and $\tan(A - B)$ ¦ $\tan(A + B) \equiv \frac{\tan A + \tan B}{1 - \tan A\tan B}$<br>$\tan(A - B) \equiv \frac{\tan A - \tan B}{1 + \tan A\tan B}$
sin2 ¦ L ¦ $\sin 2A$ ¦ $\sin 2A \equiv 2\sin A\cos A$
cos2 ¦ L ¦ $\cos 2A$: three forms ¦ $\cos 2A \equiv \cos^2 A - \sin^2 A$<br>$\cos 2A \equiv 2\cos^2 A - 1$<br>$\cos 2A \equiv 1 - 2\sin^2 A$
tan2 ¦ L ¦ $\tan 2A$ ¦ $\tan 2A \equiv \frac{2\tan A}{1 - \tan^2 A}$
factorform ¦ B6 ¦ $\sin A + \sin B$ and $\cos A + \cos B$ as products ¦ $\sin A + \sin B \equiv 2\sin\frac{A + B}{2}\cos\frac{A - B}{2}$<br>$\cos A + \cos B \equiv 2\cos\frac{A + B}{2}\cos\frac{A - B}{2}$
# pure:5.6b
rform ¦ L ¦ $a\sin x + b\cos x \equiv R\sin(x + \alpha)$, with $a, b > 0$. Find $R$ and $\tan\alpha$. ¦ $R = \sqrt{a^2 + b^2}$<br>$\tan\alpha = \frac{b}{a}$
# pure:5.7
trigcancel ¦ L? ¦ Why must you not divide both sides of a trig equation by $\sin x$ or $\cos x$? ¦ You lose the solutions where it is $0$. Take everything to one side and factorise.
triginterval ¦ L ¦ You solve $\sin(2x + 30^\circ) = k$ for $0^\circ \le x \le 360^\circ$. Which interval do you use for $2x + 30^\circ$? ¦ $30^\circ \le 2x + 30^\circ \le 750^\circ$
# pure:5.8
trigprove ¦ L? ¦ How do you set out the proof of a trig identity? ¦ Start with one side only, usually the more complicated one. Change it step by step into the other side. Do not move terms across the $\equiv$ sign.
# pure:6.1
expgraph ¦ L ¦ Where does $y = a^x$ cross the $y$-axis, and what is its asymptote? ¦ It crosses at $(0, 1)$. The asymptote is $y = 0$.
# pure:6.2
whyexp ¦ L? ¦ Why is an exponential model suitable for growth or decay? ¦ The gradient of $e^{kx}$ is $k$ times its value. So the rate of change is proportional to the amount that is there.
# pure:6.3
logdef ¦ L ¦ Write $x = a^n$ with a logarithm. ¦ $n = \log_a x$, for $a > 0$ and $x > 0$
lnexp ¦ L ¦ $\ln(e^x)$ and $e^{\ln x}$ ¦ $\ln(e^x) = x$<br>$e^{\ln x} = x$
log1 ¦ L ¦ $\log_a 1$ and $\log_a a$ ¦ $\log_a 1 = 0$<br>$\log_a a = 1$
# pure:6.4
logadd ¦ L ¦ $\log_a x + \log_a y$ ¦ $\log_a x + \log_a y \equiv \log_a(xy)$
logsub ¦ L ¦ $\log_a x - \log_a y$ ¦ $\log_a x - \log_a y \equiv \log_a\left(\frac{x}{y}\right)$
logpow ¦ L ¦ $k\log_a x$ ¦ $k\log_a x \equiv \log_a(x^k)$
logbase ¦ B5 ¦ Change the base: $\log_a x$ with logs to base $b$ ¦ $\log_a x = \frac{\log_b x}{\log_b a}$
# pure:6.5
solveax ¦ L ¦ Solve $a^x = b$. ¦ $x = \frac{\ln b}{\ln a}$
# pure:6.6
loglog ¦ L ¦ $y = ax^n$. What do you plot to get a straight line, and what are its gradient and intercept? ¦ Plot $\log y$ against $\log x$:<br>$\log y = n\log x + \log a$<br>Gradient $n$, intercept $\log a$.
loglin ¦ L ¦ $y = kb^x$. What do you plot to get a straight line, and what are its gradient and intercept? ¦ Plot $\log y$ against $x$:<br>$\log y = x\log b + \log k$<br>Gradient $\log b$, intercept $\log k$.
# pure:6.7
axtoe ¦ B5 ¦ Write $a^x$ as a power of $e$. ¦ $a^x = e^{x\ln a}$
# pure:7.1
firstprin ¦ B6 ¦ The definition of $f'(x)$ from first principles ¦ $f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}$
# pure:7.1b
convex ¦ L ¦ What is the sign of $f''(x)$ where a curve is convex, and where it is concave? ¦ Convex: $f''(x) \ge 0$<br>Concave: $f''(x) \le 0$
inflect ¦ L? ¦ What happens at a point of inflection? ¦ The curve changes between convex and concave, so $f''(x)$ changes sign. $f''(x) = 0$ alone is not enough.
# pure:7.2
dxn ¦ L ¦ Differentiate $x^n$ ¦ $nx^{n-1}$
dsin ¦ L ¦ Differentiate $\sin kx$ ¦ $k\cos kx$
dcos ¦ L ¦ Differentiate $\cos kx$ ¦ $-k\sin kx$
dexp ¦ L ¦ Differentiate $e^{kx}$ ¦ $ke^{kx}$
dln ¦ L ¦ Differentiate $\ln x$ ¦ $\frac{1}{x}$
dax ¦ L ¦ Differentiate $a^{kx}$ ¦ $ka^{kx}\ln a$
dtan ¦ B6 ¦ Differentiate $\tan kx$ ¦ $k\sec^2 kx$
dsec ¦ B6 ¦ Differentiate $\sec kx$ ¦ $k\sec kx\tan kx$
dcot ¦ B6 ¦ Differentiate $\cot kx$ ¦ $-k\operatorname{cosec}^2 kx$
dcosec ¦ B6 ¦ Differentiate $\operatorname{cosec} kx$ ¦ $-k\operatorname{cosec} kx\cot kx$
# pure:7.3
normalgrad ¦ L ¦ The gradient of the normal to $y = f(x)$ at $x = a$ ¦ $-\frac{1}{f'(a)}$, if $f'(a) \ne 0$
# pure:7.3b
statpt ¦ L ¦ What is true at a stationary point of $y = f(x)$? ¦ $f'(x) = 0$
maxmin ¦ L ¦ How does $f''(x)$ show the type of a stationary point? ¦ Minimum: $f''(x) > 0$<br>Maximum: $f''(x) < 0$<br>If $f''(x) = 0$, look at the sign of $f'(x)$ on each side.
increasing ¦ L ¦ When is $f(x)$ increasing, and when is it decreasing? ¦ Increasing: $f'(x) \ge 0$<br>Decreasing: $f'(x) \le 0$
# pure:7.4
chain ¦ L ¦ The chain rule: differentiate $f(g(x))$ ¦ $f'(g(x))g'(x)$
dlnf ¦ L ¦ Differentiate $\ln(f(x))$ ¦ $\frac{f'(x)}{f(x)}$
dinverse ¦ L ¦ $\frac{dy}{dx}$ in terms of $\frac{dx}{dy}$ ¦ $\frac{dy}{dx} = 1 \div \frac{dx}{dy}$
# pure:7.4c
rates ¦ L? ¦ You know $\frac{dV}{dt}$ and $V$ in terms of $r$. How do you find $\frac{dr}{dt}$? ¦ $\frac{dr}{dt} = \frac{dV}{dt} \div \frac{dV}{dr}$. It comes from the chain rule: $\frac{dV}{dt} = \frac{dV}{dr} \times \frac{dr}{dt}$.
# pure:7.4b
product ¦ L ¦ The product rule: differentiate $f(x)g(x)$ ¦ $f'(x)g(x) + f(x)g'(x)$
quotient ¦ B6 ¦ The quotient rule: differentiate $\frac{f(x)}{g(x)}$ ¦ $\frac{f'(x)g(x) - f(x)g'(x)}{(g(x))^2}$
# pure:7.5
implicitpow ¦ L ¦ Differentiate $y^n$ with respect to $x$ ¦ $ny^{n-1}\frac{dy}{dx}$
implicitprod ¦ L ¦ Differentiate $xy$ with respect to $x$ ¦ $x\frac{dy}{dx} + y$
# pure:7.5b
paramdiff ¦ L ¦ $\frac{dy}{dx}$ for a curve with parameter $t$ ¦ $\frac{dy}{dx} = \frac{dy}{dt} \div \frac{dx}{dt}$
# pure:7.6
rateprop ¦ L? ¦ The rate of decrease of $N$ is proportional to $N$. Write a differential equation. ¦ $\frac{dN}{dt} = -kN$, where $k > 0$.
# pure:8.1
ftc ¦ L ¦ $F'(x) = f(x)$. What is $\int_a^b f(x)\,dx$? ¦ $F(b) - F(a)$
# pure:8.2
ixn ¦ L ¦ $\int x^n\,dx$, for $n \ne -1$ ¦ $\frac{x^{n+1}}{n + 1} + c$
irecip ¦ L ¦ $\int \frac{1}{x}\,dx$ ¦ $\ln|x| + c$
isin ¦ L ¦ $\int \sin kx\,dx$ ¦ $-\frac{1}{k}\cos kx + c$
icos ¦ L ¦ $\int \cos kx\,dx$ ¦ $\frac{1}{k}\sin kx + c$
iexp ¦ L ¦ $\int e^{kx}\,dx$ ¦ $\frac{1}{k}e^{kx} + c$
ilinpow ¦ L ¦ $\int (ax + b)^n\,dx$, for $n \ne -1$ ¦ $\frac{(ax + b)^{n+1}}{a(n + 1)} + c$
ilinrecip ¦ L ¦ $\int \frac{1}{ax + b}\,dx$ ¦ $\frac{1}{a}\ln|ax + b| + c$
isec2 ¦ B7 ¦ $\int \sec^2 kx\,dx$ ¦ $\frac{1}{k}\tan kx + c$
itan ¦ B7 ¦ $\int \tan kx\,dx$ ¦ $\frac{1}{k}\ln|\sec kx| + c$
icot ¦ B7 ¦ $\int \cot kx\,dx$ ¦ $\frac{1}{k}\ln|\sin kx| + c$
isec ¦ B7 ¦ $\int \sec kx\,dx$ ¦ $\frac{1}{k}\ln|\sec kx + \tan kx| + c$
icosec ¦ B7 ¦ $\int \operatorname{cosec} kx\,dx$ ¦ $-\frac{1}{k}\ln|\operatorname{cosec} kx + \cot kx| + c$
# pure:8.2b
sinsq ¦ L ¦ Rewrite $\sin^2 x$ so that you can integrate it. ¦ $\sin^2 x \equiv \frac{1}{2}(1 - \cos 2x)$
cossq ¦ L ¦ Rewrite $\cos^2 x$ so that you can integrate it. ¦ $\cos^2 x \equiv \frac{1}{2}(1 + \cos 2x)$
tansq ¦ L ¦ Rewrite $\tan^2 x$ so that you can integrate it. ¦ $\tan^2 x \equiv \sec^2 x - 1$
# pure:8.3
areax ¦ L ¦ The area under $y = f(x)$ from $x = a$ to $x = b$, where $y \ge 0$ ¦ $\int_a^b y\,dx$
areabetween ¦ L ¦ The area between $y = f(x)$ and $y = g(x)$ from $x = a$ to $x = b$, where $f(x) \ge g(x)$ ¦ $\int_a^b (f(x) - g(x))\,dx$
areaparam ¦ L ¦ The area under a curve with parameter $t$ ¦ $\int y\,\frac{dx}{dt}\,dt$. Change the limits to values of $t$.
areaneg ¦ L ¦ What does a definite integral give where the curve is below the $x$-axis? ¦ A negative value. Find the parts above and below the axis separately to get the total area.
# pure:8.4
limitsum ¦ L ¦ $\lim_{\delta x \to 0} \sum_{x=a}^{b} f(x)\,\delta x$ ¦ $\int_a^b f(x)\,dx$
# pure:8.5
ifoverf ¦ L ¦ $\int \frac{f'(x)}{f(x)}\,dx$ ¦ $\ln|f(x)| + c$
ichain ¦ L ¦ $\int f'(g(x))g'(x)\,dx$ ¦ $f(g(x)) + c$
sublimits ¦ L? ¦ You use a substitution in a definite integral. Which three things must you change? ¦ The expression, the $dx$ and the limits.
# pure:8.5b
iparts ¦ B7 ¦ Integration by parts: $\int u\frac{dv}{dx}\,dx$ ¦ $uv - \int v\frac{du}{dx}\,dx$
# pure:8.6
ipartial ¦ L ¦ $\int \left(\frac{A}{x + a} + \frac{B}{x + b}\right)dx$ ¦ $A\ln|x + a| + B\ln|x + b| + c$
# pure:8.7
separable ¦ L ¦ Separate the variables: $\frac{dy}{dx} = f(x)g(y)$ ¦ $\int \frac{1}{g(y)}\,dy = \int f(x)\,dx$
growthsol ¦ L ¦ The general solution of $\frac{dy}{dx} = ky$ ¦ $y = Ae^{kx}$
# pure:9.1
signchange ¦ L? ¦ What shows that $f(x) = 0$ has a root between $a$ and $b$? ¦ $f(a)$ and $f(b)$ have opposite signs, and $f$ is continuous between $a$ and $b$. You must say both.
signfail ¦ L? ¦ Give three reasons why a change of sign test can fail. ¦ 1. There is an even number of roots in the interval, so the sign does not change.<br>2. The curve touches the axis but does not cross it.<br>3. There is a vertical asymptote, so the sign changes without a root.
rootaccuracy ¦ L? ¦ How do you show that a root is $1.32$ to 2 decimal places? ¦ Show that $f(1.315)$ and $f(1.325)$ have opposite signs, and say that $f$ is continuous.
# pure:9.2
iterate ¦ L? ¦ How do you use iteration to solve $f(x) = 0$? ¦ Rearrange it as $x = g(x)$. Choose a start value and repeat $x_{n+1} = g(x_n)$ until the values settle.
# pure:9.3
newton ¦ B7 ¦ The Newton-Raphson formula for $f(x) = 0$ ¦ $x_{n+1} = x_n - \frac{f(x_n)}{f'(x_n)}$
newtonfail ¦ L? ¦ When does the Newton-Raphson method fail? ¦ When $f'(x_n) = 0$, because the tangent never meets the $x$-axis. It can also go to another root if the start value is near a stationary point.
# pure:9.4
trapezium ¦ B7 ¦ The trapezium rule with $n$ strips ¦ $\int_a^b y\,dx \approx \frac{1}{2}h\{y_0 + y_n + 2(y_1 + y_2 + \dots + y_{n-1})\}$<br>where $h = \frac{b - a}{n}$
trapover ¦ L ¦ When is the trapezium rule too big, and when is it too small? ¦ Too big (an over-estimate) when the curve is convex.<br>Too small (an under-estimate) when the curve is concave.
# pure:10.1
components ¦ L ¦ A vector has magnitude $r$ and makes an angle $\theta$ with $\mathbf{i}$. Write it in components. ¦ $r\cos\theta\,\mathbf{i} + r\sin\theta\,\mathbf{j}$
# pure:10.2
magnitude ¦ L ¦ The magnitude of $x\mathbf{i} + y\mathbf{j} + z\mathbf{k}$ ¦ $\sqrt{x^2 + y^2 + z^2}$
unitvec ¦ L ¦ The unit vector in the direction of $\mathbf{a}$ ¦ $\frac{\mathbf{a}}{|\mathbf{a}|}$
diraxis ¦ L ¦ The angle $\theta$ between $\mathbf{a} = x\mathbf{i} + y\mathbf{j} + z\mathbf{k}$ and the $x$-axis ¦ $\cos\theta = \frac{x}{|\mathbf{a}|}$
# pure:10.3
parallelvec ¦ L? ¦ When are $\mathbf{a}$ and $\mathbf{b}$ parallel? ¦ When $\mathbf{a} = k\mathbf{b}$ for a number $k$.
# pure:10.4
abvec ¦ L ¦ $\overrightarrow{AB}$ in terms of the position vectors $\mathbf{a}$ and $\mathbf{b}$ ¦ $\overrightarrow{AB} = \mathbf{b} - \mathbf{a}$
midvec ¦ L ¦ The position vector of the midpoint of $AB$ ¦ $\frac{1}{2}(\mathbf{a} + \mathbf{b})$
# pure:10.5
collinear ¦ L? ¦ How do you use vectors to show that $A$, $B$ and $C$ are on a straight line? ¦ Show that $\overrightarrow{AB}$ is a multiple of $\overrightarrow{BC}$. They are parallel and share the point $B$.
`;
