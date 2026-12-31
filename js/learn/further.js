// "Learn it" pages for the Core Pure and Further Mechanics topics that start switched off. How a page is written is explained in js/core/learn.js.
export default String.raw`
# further:5.1b ¦ cq-volexp
When a region is turned through $2\pi$ about an axis, it makes a solid. Think of it as many thin discs. A disc has the volume $\pi \times \text{radius}^2 \times \text{thickness}$, and the integral adds them up.
- About the $x$-axis: $V = \pi\displaystyle\int y^2\,dx$
- About the $y$-axis: $V = \pi\displaystyle\int x^2\,dy$
- Parametric curve about the $x$-axis: $V = \pi\displaystyle\int y^2\,\frac{dx}{dt}\,dt$
1. Square $y$ first and simplify. This often makes the integral easy.
2. For a parametric curve, find $\frac{dx}{dt}$ and change the limits to values of $t$.
3. Integrate, put in the limits, and multiply by $\pi$.
If there is a gap inside the solid, find the outer volume and subtract the inner one.
! Square the whole of $y$. For $y = x + 1$, $y^2$ is $x^2 + 2x + 1$ and not $x^2 + 1$.

# further:5.2 ¦ cq-imp-exp
An integral is improper if a limit is infinite, or if the function is not defined somewhere in the interval, for example $\frac{1}{\sqrt{x}}$ at $x = 0$. You cannot just put in such a limit. You replace it by $t$ and see what happens as $t$ gets close to it.
1. Say why the integral is improper.
2. Replace the difficult limit by $t$.
3. Integrate and put in the limits, so that the answer depends on $t$.
4. Let $t$ tend to the difficult limit.
If the result gets close to a finite number, the integral converges and this number is its value. If not, it diverges and has no value.
= $\displaystyle\int_1^\infty \frac{1}{x^2}\,dx = \lim_{t \to \infty}\left(1 - \frac{1}{t}\right) = 1$
! Write the limit clearly. Never write $\infty$ as if it were a number, for example $\frac{1}{\infty}$.

# further:5.3 ¦ cq-mean-poly
The mean value of a function is its average height over an interval. Imagine that you flatten the graph into a rectangle with the same width and the same area. The height of the rectangle is the mean value.
= $\text{mean value of } f \text{ on } [a, b] = \dfrac{1}{b - a}\displaystyle\int_a^b f(x)\,dx$
1. Find $b - a$.
2. Work out the integral from $a$ to $b$.
3. Divide the integral by $b - a$.
If $f$ has the mean value $m$, then $f(x) + c$ has the mean value $m + c$, and $kf(x)$ has $km$. You can use this without a new integral.
! The mean value is not the average of $f(a)$ and $f(b)$. That is only true for a straight line.

# further:5.4 ¦ cq-pf-find
You already split fractions with linear factors such as $\frac{A}{x + 1}$. A quadratic factor that cannot be factorised, such as $x^2 + 9$, needs a linear expression on top.
= $\dfrac{\text{top}}{(x + a)(x^2 + c)} = \dfrac{A}{x + a} + \dfrac{Bx + C}{x^2 + c}$
1. If the degree of the top is not smaller than the degree of the bottom, divide first.
2. Write the form and multiply by the whole bottom.
3. Put in $x = -a$ to find $A$.
4. Compare coefficients to find $B$ and $C$.
To integrate, split $\dfrac{Bx + C}{x^2 + c}$ into two parts. The first gives $\frac{B}{2}\ln(x^2 + c)$. The second gives an $\arctan$.
! Check first if the quadratic factorises. $x^2 - 9$ is $(x - 3)(x + 3)$, so it gives two simple fractions.

# further:5.5 ¦ cq-dinv
These three results are in the formulae booklet, but you must also be able to derive them.
= $\dfrac{d}{dx}\arcsin x = \dfrac{1}{\sqrt{1 - x^2}} \qquad \dfrac{d}{dx}\arccos x = -\dfrac{1}{\sqrt{1 - x^2}} \qquad \dfrac{d}{dx}\arctan x = \dfrac{1}{1 + x^2}$
How to derive the first one:
1. Let $y = \arcsin x$, so $\sin y = x$.
2. Differentiate with respect to $x$: $\cos y\,\dfrac{dy}{dx} = 1$.
3. $\cos y = \sqrt{1 - \sin^2 y} = \sqrt{1 - x^2}$. The positive root is right, because $y$ is between $-\frac{\pi}{2}$ and $\frac{\pi}{2}$.
4. So $\dfrac{dy}{dx} = \dfrac{1}{\sqrt{1 - x^2}}$.
If there is something else inside, use the chain rule. For $\arctan 3x$: replace $x$ by $3x$, then multiply by $3$. This gives $\dfrac{3}{1 + 9x^2}$.
! Square everything inside: $(3x)^2 = 9x^2$, not $3x^2$.

# further:5.6 ¦ cq-std
These integrals look hard, but they are the results for $\arcsin$ and $\arctan$ backwards. Both are in the formulae booklet.
= $\displaystyle\int \frac{1}{\sqrt{a^2 - x^2}}\,dx = \arcsin\frac{x}{a} + c \qquad \int \frac{1}{a^2 + x^2}\,dx = \frac{1}{a}\arctan\frac{x}{a} + c$
1. Look at the bottom. A square root with minus gives $\arcsin$. No root and a plus gives $\arctan$.
2. If $x^2$ has a number in front, take it out first: $9x^2 + 16 = 9\left(x^2 + \frac{16}{9}\right)$, so $a = \frac{4}{3}$.
3. Find $a$ and use the formula.
To show why they work, use a substitution: $x = a\sin\theta$ for the first one, because $a^2 - a^2\sin^2\theta = a^2\cos^2\theta$. Use $x = a\tan\theta$ for the second one.
If there is an $x$ on top, as in $\dfrac{x}{x^2 + 9}$, it is not one of these. It gives a $\ln$.
! Only the $\arctan$ formula has $\frac{1}{a}$ in front.

# further:9.1 ¦ cr-ifpower
Some equations cannot be solved by separating the variables. If the equation has the form below, there is a trick that always works.
= $\dfrac{dy}{dx} + P(x)\,y = Q(x)$
You multiply everything by an integrating factor $I$. It is chosen so that the left side becomes the derivative of one product: $\dfrac{d}{dx}(Iy)$.
1. Divide so that $\dfrac{dy}{dx}$ stands alone. Then read off $P(x)$ with its sign.
2. Find $I = e^{\int P(x)\,dx}$. You do not need a constant here.
3. Multiply the whole equation by $I$. The left side is now $\dfrac{d}{dx}(Iy)$.
4. Integrate both sides: $Iy = \displaystyle\int I\,Q(x)\,dx + c$.
5. Use the given values to find $c$. Then divide by $I$.
Useful: $e^{n\ln x} = x^n$. So $P = \frac{3}{x}$ gives $I = x^3$.
! Add $c$ before you divide by $I$. The constant is divided by $I$ too.

# further:9.2 ¦ cr-family
A differential equation gives the gradient of a curve at each point. Many curves fit it, so the general solution has an unknown constant such as $C$. Each value of $C$ gives one curve. Together they are called a family of curves.
A particular solution is one curve of the family. You need a condition, for example a point that the curve passes through, to find $C$.
1. Find or use the general solution.
2. Put the given values of $x$ and $y$ into it.
3. Solve for $C$ and write the solution again with this number.
A first order equation has one constant, so it needs one condition. A second order equation has two constants, so it needs two conditions, often $y$ and $\frac{dy}{dx}$ at the same $x$.
To check that something is a solution, differentiate it and put it into the equation.
! Put in the condition before you round anything, and differentiate first if the condition is about $\frac{dy}{dx}$.

# further:9.3 ¦ cr-cool
Many real situations tell you how fast something changes. Turn the sentence into a differential equation.
- "The rate of change of $x$" is $\dfrac{dx}{dt}$.
- "Is proportional to" means multiply by a constant $k$.
- "Decreases" gives a minus sign.
- For a tank: rate of change = rate in − rate out. The rate out is the concentration in the tank × the flow out. The concentration is the amount divided by the volume at that time.
1. Say what the letters stand for, with units.
2. Write the equation.
3. Solve it by separating variables or with an integrating factor.
4. Use the starting value to find the constant.
5. Answer in context, and comment on the model. For example, what happens for a very large $t$?
! In a tank problem, check if the volume changes. If $5$ litres flow in and $3$ flow out each minute, the volume is $V_0 + 2t$.

# further:9.4 ¦ cr-distinct
A second order equation has $\frac{d^2y}{dx^2}$ in it. "Homogeneous" means that the right side is $0$. The function $e^{mx}$ keeps its shape when you differentiate it, so we try $y = e^{mx}$. This turns the equation into a quadratic, called the auxiliary equation.
= $a\dfrac{d^2y}{dx^2} + b\dfrac{dy}{dx} + cy = 0 \quad\to\quad am^2 + bm + c = 0$
The roots decide the general solution:
- Two different real roots $m_1$, $m_2$: $y = Ae^{m_1x} + Be^{m_2x}$
- One repeated root $m$: $y = (A + Bx)e^{mx}$
- Complex roots $p \pm qi$: $y = e^{px}(A\cos qx + B\sin qx)$
1. Write and solve the auxiliary equation.
2. Write the general solution of the right form.
3. If there are conditions, use $y$ for one equation. Then differentiate and use $\frac{dy}{dx}$ for the other.
! For a repeated root, $Ae^{mx} + Be^{mx}$ is only one solution written twice. You need the extra $x$.

# further:9.5 ¦ cr-pipoly
Now the right side is a function $f(x)$ and not $0$. The general solution has two parts.
= $y = \text{complementary function} + \text{particular integral}$
The complementary function (CF) solves the equation with $0$ on the right. The particular integral (PI) is any one solution of the full equation. You find it by trying a function of the same type as $f(x)$:
- $f$ is a constant: try $y = \lambda$
- $f$ is linear: try $y = \lambda x + \mu$
- $f$ is $ke^{px}$: try $y = \lambda e^{px}$
- $f$ has $\cos\omega x$ or $\sin\omega x$: try $y = \lambda\cos\omega x + \mu\sin\omega x$
1. Find the CF from the auxiliary equation.
2. Choose the trial function. If it is already in the CF, multiply it by $x$.
3. Differentiate it twice, put it into the equation, and compare coefficients.
4. Add CF and PI. Only then use the conditions to find $A$ and $B$.
! Find $A$ and $B$ from the full solution, not from the CF alone.

# further:9.6 ¦ cr-which
You can see what a solution looks like before you solve the equation. The auxiliary equation $am^2 + bm + c = 0$ has the discriminant $b^2 - 4ac$.
- $b^2 - 4ac > 0$: two real roots, so two exponentials. No oscillation.
- $b^2 - 4ac = 0$: a repeated root, so $(A + Bx)e^{mx}$. No oscillation.
- $b^2 - 4ac < 0$: complex roots $p \pm qi$, so $e^{px}(A\cos qx + B\sin qx)$. This oscillates.
In the last case, $p$ decides what happens to the size of the waves. If $p < 0$ they get smaller, if $p > 0$ they get bigger, and if $p = 0$ they stay the same.
1. Write down $a$, $b$ and $c$ with their signs.
2. Work out $b^2 - 4ac$.
3. Match its sign with the list.
You can also go backwards: from the roots, make the quadratic with the sum and the product of the roots.
! $-4ac$ becomes positive if $a$ and $c$ have different signs. Then the discriminant is always positive.

# further:9.7 ¦ cr-basics
In simple harmonic motion (SHM) a particle moves to and fro about a centre $O$. The acceleration always points to the centre, and it is proportional to the distance from the centre.
= $\ddot{x} = -\omega^2x$
From this equation you get everything else. $a$ is the amplitude, the greatest distance from $O$.
- Period: $T = \dfrac{2\pi}{\omega}$
- Speed: $v^2 = \omega^2(a^2 - x^2)$. It is greatest at the centre: $a\omega$.
- Size of the acceleration: greatest at the ends, $a\omega^2$, and $0$ at the centre.
- Position: $x = a\cos\omega t$ if it starts at an end, and $x = a\sin\omega t$ if it starts at the centre.
1. Find $\omega$ first, from the equation or from the period.
2. Find the amplitude.
3. Choose the right formula for what is asked.
To prove SHM, use $F = ma$ and show that $\ddot{x} = -(\text{a positive constant}) \times x$.
! The number in front of $x$ is $\omega^2$. If $\ddot{x} = -9x$, then $\omega = 3$. Use radians.

# further:9.8 ¦ cr-damping
Real oscillations lose energy. A resistance that is proportional to the speed adds a term with $\dot{x}$. This is called damping.
= $\ddot{x} + k\dot{x} + \omega^2x = 0$
The discriminant $k^2 - 4\omega^2$ of the auxiliary equation tells you the kind of damping:
- $k^2 > 4\omega^2$: heavy damping. No oscillation, and it returns slowly.
- $k^2 = 4\omega^2$: critical damping. No oscillation, on the border between the other two.
- $k^2 < 4\omega^2$: light damping. It oscillates, but the swings get smaller.
In a forced oscillation there is also a function of $t$ on the right side, for example $f(t) = 5\cos 2t$. Then the solution is CF + PI. With damping, the CF dies away after some time. What is left is the PI, called the steady state.
1. Use $F = ma$ to write the equation. Resistance and the pull of the spring have a minus sign.
2. Divide by the mass.
3. Solve it like any other second order equation.
! The resistance is against the velocity, so it is $-(\text{constant}) \times \dot{x}$, whichever way the particle is moving.

# further:9.9 ¦ cr-eliminate
Two quantities can affect each other, for example hunters and their prey. Then you have two equations that both contain $x$ and $y$. The idea is to remove one of them, so that one second order equation is left.
1. Make $y$ the subject of the equation for $\dfrac{dx}{dt}$.
2. Differentiate it to get $\dfrac{dy}{dt}$ in terms of $\dfrac{d^2x}{dt^2}$ and $\dfrac{dx}{dt}$.
3. Put both into the other equation. Now only $x$ is left.
4. Solve this second order equation for $x$.
5. Put $x$ and $\dfrac{dx}{dt}$ into step 1 to get $y$.
6. Use the starting values of $x$ and $y$ to find the two constants.
The starting value of $\frac{dx}{dt}$ is often not given. Get it from the first equation with the starting values of $x$ and $y$.
! Do not find $y$ by solving a new second order equation. That would give two extra constants. Use step 1.

# fm1:1.2 ¦ fm1-find
Momentum is mass times velocity, and it has a direction. In two dimensions you use vectors. The impulse of a force is the change of momentum.
= $\mathbf{I} = m\mathbf{v} - m\mathbf{u}$
In a collision without outside forces, the total momentum stays the same: $m_1\mathbf{u}_1 + m_2\mathbf{u}_2 = m_1\mathbf{v}_1 + m_2\mathbf{v}_2$.
1. Write the velocities with $\mathbf{i}$ and $\mathbf{j}$.
2. Put them into the equation and solve the $\mathbf{i}$ part and the $\mathbf{j}$ part separately.
3. For the size of an impulse or a speed, use Pythagoras. For an angle, use $\tan$.
If you only have speeds and the angle between the directions, draw a triangle with the sides $mu$, $mv$ and $I$, and use the cosine rule.
! Do not subtract the speeds. A ball that comes back with the same speed has a large change of momentum, because the direction has changed.

# fm1:3.1 ¦ fm1-hooke
An elastic string or spring pulls back when you stretch it. Hooke's law says that the tension is proportional to the extension.
= $T = \dfrac{\lambda x}{l}$
$l$ is the natural length, $x$ is the extension, and $\lambda$ is the modulus of elasticity in newtons. It tells you how stiff the string is.
1. Find the extension: length now − natural length.
2. Use $T = \dfrac{\lambda x}{l}$.
3. If the particle is at rest, the forces balance. For one that hangs freely, $T = mg$.
A string can only pull. If it is shorter than its natural length, it is slack and $T = 0$. A spring can also be compressed. Then it pushes, and $x$ is the compression.
! $x$ is the extension and not the whole length. This is the most common mistake.

# fm1:3.2 ¦ fm1-epe
A stretched string stores energy. This elastic potential energy (EPE) is the work that was needed to stretch it.
= $\text{EPE} = \dfrac{\lambda x^2}{2l}$
Now there are three kinds of energy: kinetic $\frac{1}{2}mv^2$, gravitational $mgh$ and elastic. If there is no friction or other resistance, their total stays the same.
1. Choose two moments: the start and the moment in the question.
2. Write down KE, GPE and EPE at each moment. A string that is slack has no EPE.
3. Set the totals equal. If there is friction, energy at the start − work against friction = energy at the end.
4. Solve the equation.
At the lowest point of a fall, or at the greatest extension, the speed is $0$ for a moment, so the KE is $0$.
! The particle is not in equilibrium at the lowest point. Do not use $T = mg$ there. Use energy.

# fm1:5.1 ¦ fm1-oblique
A smooth sphere hits a smooth surface at an angle. Because everything is smooth, the force of the impact acts only at right angles to the surface. So split the velocity into two parts.
- Parallel to the surface: no force, so this part does not change.
- Perpendicular to the surface: it is reversed and multiplied by $e$, the coefficient of restitution.
1. Draw the surface and split the velocity before the impact.
2. Write the two parts after the impact.
3. Put them together: Pythagoras for the speed, $\tan$ for the angle.
When two smooth spheres collide, use the line of centres. Along it, use conservation of momentum and Newton's law of restitution. Perpendicular to it, each sphere keeps its own velocity.
! Check if the angle is given with the surface or with the perpendicular to it. This decides where $\sin$ and $\cos$ go.

# fm1:5.2 ¦ fm1-cornervec
If a sphere hits one wall and then another, treat it as two separate impacts. The velocity after the first impact is the velocity before the second one.
At each wall: the part parallel to that wall stays the same, and the part perpendicular to it is reversed and multiplied by $e$.
1. Draw the path and the first wall. Find the velocity after the first impact as two components.
2. For the second wall, decide again which component is parallel and which is perpendicular.
3. Find the new components, then the speed or the angle.
For two walls at right angles with the same $e$, each component is changed once. So the last velocity is $-e$ times the first one: the sphere comes back parallel to its first path. The kinetic energy is multiplied by $e^2$.
! Do not use the same component both times. What is parallel to the first wall is perpendicular to a second wall at right angles.
`;
