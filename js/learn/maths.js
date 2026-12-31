// "Learn it" pages for the Statistics and Mechanics topics that start switched off. How a page is written is explained in js/core/learn.js.
export default String.raw`
# stats:2.2b ¦ rf2_2b-natural
Some scatter diagrams curve, so a straight regression line does not fit them. Two common curved models become straight lines when you take logs.
- $y = ax^n$ gives $\log y = \log a + n\log x$. Plot $\log y$ against $\log x$. The gradient is $n$ and the intercept is $\log a$.
- $y = kb^x$ gives $\log y = \log k + x\log b$. Plot $\log y$ against $x$. The gradient is $\log b$ and the intercept is $\log k$.
How to get back to $y$:
1. Compare the line that you are given with the right log equation above.
2. Read off the gradient and the intercept.
3. Undo each log: for base $10$ use $10^{\ldots}$, and for $\ln$ use $e^{\ldots}$.
! The intercept is $\log a$, not $a$. You still have to undo the log.

# stats:3.2b ¦ stats-cond
$P(A \mid B)$ means the probability of $A$ when you already know that $B$ has happened. You only look at the outcomes inside $B$, so you divide by $P(B)$ and not by $1$.
= $P(A \mid B) = \dfrac{P(A \cap B)}{P(B)}$
1. Write down which event is known. It goes on the bottom.
2. Find the probability that both happen. It goes on the top.
3. If you only have $P(A \cup B)$, use $P(A \cup B) = P(A) + P(B) - P(A \cap B)$ to get $P(A \cap B)$ first.
With a two-way table, use the total of the row or column of the known event as the bottom number.
$A$ and $B$ are independent if knowing one does not change the other: $P(A \mid B) = P(A)$.
! $P(A \mid B)$ and $P(B \mid A)$ have the same top, but different bottoms. They are usually not equal.

# stats:3.3 ¦ rf3_3-two-models
A probability model is a simple picture of a real situation. It is only as good as its assumptions, so exam questions ask you to name an assumption and say if it is realistic.
- A discrete uniform model assumes that every outcome is equally likely.
- A binomial model assumes a fixed number of trials, two outcomes, the same probability each time, and independent trials.
- A normal model assumes continuous data that is symmetrical and bell-shaped.
To test a model against data:
1. Work out the expected frequency: total number × probability in the model.
2. Compare it with the frequency that was really observed.
3. If they are far apart, the model does not fit well. Say which assumption is probably wrong.
! Always answer in the context of the question. "The trials are not independent" gets less than "If one student in the class is ill, the others are more likely to be ill too".

# stats:4.2 ¦ stats-prob
A normal distribution is a model for continuous data that gathers around a mean, for example heights. $X \sim \mathrm{N}(\mu, \sigma^2)$ has the mean $\mu$ and the variance $\sigma^2$. Its graph is a bell that is symmetrical about $\mu$, with points of inflection at $\mu - \sigma$ and $\mu + \sigma$.
The area under the curve is probability. The whole area is $1$, so half of it is on each side of the mean. A single value has the probability $0$, so $P(X < a)$ and $P(X \le a)$ are the same.
1. Sketch the bell, mark the mean, and shade the area that you want.
2. Going from a value to a probability: use the normal distribution function on your calculator.
3. Going from a probability to a value: use the inverse normal function. It needs the area to the left.
4. If $\mu$ or $\sigma$ is unknown, change to $Z = \dfrac{X - \mu}{\sigma}$, where $Z \sim \mathrm{N}(0, 1)$, and solve an equation.
! The second number in $\mathrm{N}(\mu, \sigma^2)$ is the variance. For $\mathrm{N}(50, 16)$ you type $\sigma = 4$.

# stats:4.2b ¦ tc4_2b-correction
A binomial distribution with many trials looks like a bell. So when $n$ is large and $p$ is close to $0.5$, you can use a normal distribution in its place. Give it the same mean and the same variance.
= $X \sim \mathrm{B}(n, p) \;\approx\; Y \sim \mathrm{N}\big(np,\; np(1 - p)\big)$
The binomial only has whole numbers, but the normal is continuous. The bar for the value $k$ goes from $k - 0.5$ to $k + 0.5$. Using these half steps is called a continuity correction.
- $P(X \le k)$ becomes $P(Y < k + 0.5)$, because the bar for $k$ is included.
- $P(X < k)$ becomes $P(Y < k - 0.5)$, because it is not included.
- $P(X \ge k)$ becomes $P(Y > k - 0.5)$.
- $P(X > k)$ becomes $P(Y > k + 0.5)$.
! Write the values of $X$ that you want first, for example "$X > 12$ means $13, 14, \ldots$". Then go half a step outside them.

# stats:4.3 ¦ rf4_3-sort
Before you calculate anything, decide which distribution fits the situation.
- Discrete uniform: a few separate values that are all equally likely, for example one roll of a fair dice.
- Binomial: you count successes in a fixed number of independent trials, each with the same probability.
- Normal: a measured quantity, for example a mass or a time, with most values near the mean and fewer far away on both sides.
1. Ask if the variable is counted or measured. Measured suggests normal.
2. If it is counted, check the four conditions of the binomial.
3. For a normal model, check that the data is roughly symmetrical and that nearly all of it lies within $3$ standard deviations of the mean.
! A normal model can be wrong because it allows impossible values. If the mean is $4$ and the standard deviation is $5$, it would give many negative times.

# stats:5.1b ¦ stats-one
The product moment correlation coefficient $r$ measures how close the points of a sample are to a straight line. It is between $-1$ and $1$. But a small sample can show correlation by luck. This test asks if the whole population really has correlation. The population value is called $\rho$ (rho).
1. Write $H_0: \rho = 0$. This means no correlation.
2. Write $H_1$: $\rho > 0$ for positive, $\rho < 0$ for negative, or $\rho \ne 0$ for any correlation.
3. Find the critical value in the table, from the sample size and the significance level. For $\rho \ne 0$ use half of the significance level.
4. If $r$ is further from $0$ than the critical value, reject $H_0$.
5. Write the conclusion in context: "There is evidence of positive correlation between …".
If you get a p-value in place of a critical value, reject $H_0$ when it is smaller than the significance level.
! The hypotheses are about $\rho$, not $r$. You already know $r$.

# stats:5.3 ¦ rf5_3-first-steps
The mean of a sample changes less than single values do, because high and low values balance out. If $X \sim \mathrm{N}(\mu, \sigma^2)$, then the mean of a sample of size $n$ has this distribution:
= $\bar{X} \sim \mathrm{N}\left(\mu, \dfrac{\sigma^2}{n}\right)$
Its standard deviation is $\dfrac{\sigma}{\sqrt{n}}$. The test asks if the sample mean is too far from the old mean to be luck.
1. Write $H_0: \mu = \ldots$ with the old value, and $H_1$ with $<$, $>$ or $\ne$.
2. Assume $H_0$ and write the distribution of $\bar{X}$.
3. Find the probability of a sample mean that is at least as extreme as yours.
4. Compare it with the significance level. For $\ne$, compare with half of it.
5. If the probability is smaller, reject $H_0$. Write the conclusion in context.
! Use $\dfrac{\sigma}{\sqrt{n}}$ as the standard deviation in your calculator, not $\sigma$.

# maths:7.3b ¦ maths-vec-suvat
In two dimensions, velocity and acceleration are vectors. $\mathbf{i}$ and $\mathbf{j}$ are at right angles, so the two directions do not affect each other. You can use the same formulae as on a straight line, with vectors.
= $\mathbf{v} = \mathbf{u} + \mathbf{a}t \qquad \mathbf{s} = \mathbf{u}t + \tfrac{1}{2}\mathbf{a}t^2$
$\mathbf{s}$ is the change of position. If the particle starts at $\mathbf{r}_0$, its position is $\mathbf{r} = \mathbf{r}_0 + \mathbf{s}$. With constant velocity this is just $\mathbf{r} = \mathbf{r}_0 + \mathbf{v}t$.
1. Write down $\mathbf{u}$, $\mathbf{a}$ and $t$.
2. Work out the $\mathbf{i}$ part and the $\mathbf{j}$ part separately.
3. For a speed or a distance, use Pythagoras. For a direction, use $\tan$ and a sketch.
"Moving parallel to $\mathbf{i}$" means that the $\mathbf{j}$ part of the velocity is $0$. "Due north of $O$" means that the $\mathbf{i}$ part of the position is $0$.
! Velocity decides the direction of movement. Position decides where the particle is. Read carefully which one is asked for.

# maths:7.4b ¦ maths-vdiff
When the acceleration changes with time, you cannot use the constant acceleration formulae. Use calculus on each component.
- Position $\mathbf{r}$ → velocity $\mathbf{v}$ → acceleration $\mathbf{a}$: differentiate with respect to $t$.
- Acceleration → velocity → position: integrate with respect to $t$.
1. Decide if you go down the chain (differentiate) or up (integrate).
2. Do the $\mathbf{i}$ part and the $\mathbf{j}$ part separately.
3. After integrating, add a constant vector $\mathbf{c}$. Find it from a known value, for example the velocity at $t = 0$.
4. Put in the value of $t$ last. Then use Pythagoras if you need a speed.
For a force, find $\mathbf{a}$ first and then use $\mathbf{F} = m\mathbf{a}$.
! Do not leave out the constant vector. It is $\mathbf{0}$ only if the particle starts at rest or at the origin and every term is $0$ at that time.

# maths:7.5 ¦ maths-level
A projectile moves only under gravity. The key idea is to split the motion into two independent parts that share the same time.
- Horizontal: there is no force, so the velocity $u\cos\alpha$ is constant. Distance = $u\cos\alpha \times t$.
- Vertical: the acceleration is $g$ downwards. Start with $u\sin\alpha$ and use the constant acceleration formulae.
1. Split the first velocity into $u\cos\alpha$ and $u\sin\alpha$.
2. Choose the positive direction for the vertical part, usually up, so $a = -9.8$.
3. Find the time from one part, and use it in the other part.
At the greatest height the vertical velocity is $0$. When the projectile is back on level ground, its vertical displacement is $0$. The speed at any time comes from both velocity parts with Pythagoras.
The model assumes a particle with no air resistance and constant $g$.
! At the greatest height the speed is not $0$. The horizontal velocity is still there.

# maths:8.2 ¦ maths-smooth-slope
On a slope, turn your axes: use the direction along the slope and the direction perpendicular to it. Then the acceleration has only one part. The weight $mg$ is the only force that you must split.
- Along the slope, downwards: $mg\sin\alpha$
- Perpendicular to the slope: $mg\cos\alpha$
1. Draw the slope with the weight, the normal reaction $R$ and any other force.
2. Perpendicular to the slope there is no movement, so the forces balance. If nothing else acts in that direction, $R = mg\cos\alpha$.
3. Along the slope use $F = ma$. Take the direction of movement as positive.
On a smooth slope with no other force, $mg\sin\alpha = ma$, so $a = g\sin\alpha$. The mass cancels.
! $R$ is $mg\cos\alpha$, not $mg$. To check $\sin$ and $\cos$: on a flat surface $\alpha = 0$, so the part along the slope must be $0$.

# maths:8.4b ¦ xgm8_4b-balance
Two particles are joined by a string that goes over a pulley at the top of a slope. A light string has the same tension $T$ at both ends if the pulley is smooth. An inextensible string gives both particles the same size of acceleration.
1. Draw each particle on its own with all its forces.
2. Decide which way the system moves.
3. For the particle on the slope, resolve perpendicular to the slope to get $R = mg\cos\alpha$. If the slope is rough and it slides, friction is $\mu R$, against the movement.
4. Write $F = ma$ for each particle, along its own direction of movement.
5. Add the two equations. $T$ cancels, and you get $a$. Put it back to find $T$.
If the system is in equilibrium, $a = 0$. For a hanging particle, $T$ is then equal to its weight.
! After the string breaks or goes slack there is no tension. The acceleration changes, so start again with new equations.

# maths:8.5 ¦ rg8_5-balance
The resultant is the single force that has the same effect as all the forces together. It decides the acceleration: $\mathbf{F} = m\mathbf{a}$.
1. Choose two perpendicular directions, for example horizontal and vertical.
2. Resolve every force: a force $F$ at the angle $\theta$ to a direction has the part $F\cos\theta$ in that direction and $F\sin\theta$ perpendicular to it.
3. Add the parts in each direction, with signs. This gives $X$ and $Y$.
4. The size is $\sqrt{X^2 + Y^2}$, and the angle comes from $\tan\theta = \dfrac{Y}{X}$.
If the forces are given with $\mathbf{i}$ and $\mathbf{j}$, just add the components.
In equilibrium the resultant is zero, so $X = 0$ and $Y = 0$. This gives two equations.
! Two forces of $3$ N and $4$ N do not always make $5$ N or $7$ N. It depends on the angle between them.

# maths:8.6 ¦ fr-flat-motion|accel
Friction acts along a rough surface, against the movement (or against the way the object would start to move). It is only as big as it needs to be, up to a largest value.
= $F \le \mu R$
$R$ is the normal reaction and $\mu$ is the coefficient of friction. When the object slides, or is just about to slide, $F = \mu R$.
1. Draw all the forces. Friction points against the movement.
2. Resolve perpendicular to the surface to find $R$.
3. If it slides, or is on the point of moving, write $F = \mu R$.
4. Along the surface use $F = ma$, or forces balance if it does not accelerate.
To test if an object moves, compare the force that pushes it with the largest possible friction $\mu R$.
! $R$ is not always $mg$. On a slope it is $mg\cos\alpha$. A rope that pulls upwards makes $R$ smaller.

# maths:9.1 ¦ maths-two-supports
A moment measures the turning effect of a force about a point. Its unit is N m.
= $\text{moment} = \text{force} \times \text{perpendicular distance from the point}$
A beam in equilibrium does not move and does not turn. So the forces up equal the forces down, and the clockwise moments equal the anticlockwise moments about any point.
1. Draw the beam with all forces. If it is uniform, its weight acts at the middle.
2. Take moments about a point where an unknown force acts. That force then has no moment.
3. Solve for the other unknown force.
4. Use "up = down" to find the last force.
If a beam is about to tilt about one support, the reaction at the other support is $0$.
! Measure every distance from the point that you take moments about, not from the end of the beam.

# maths:9.1b ¦ td9_1b-string
For a ladder or a hinged rod, the forces are not all parallel. You need three equations: horizontal forces balance, vertical forces balance, and moments balance.
- Smooth wall or floor: only a normal reaction, perpendicular to the surface.
- Rough floor: a normal reaction and also friction along the floor. In limiting equilibrium, $F = \mu R$.
- Hinge: a force with a horizontal and a vertical part.
1. Draw all the forces and mark the angle and the lengths.
2. Take moments about the foot of the ladder or the hinge, because most unknown forces act there.
3. Use perpendicular distances. For a ladder of length $2a$ at the angle $\theta$ to the floor, the weight at the middle has the distance $a\cos\theta$, and the reaction of the wall has $2a\sin\theta$.
4. Resolve horizontally and vertically to find the rest.
! Do not multiply a force by the length along the ladder. Use the part of the length that is perpendicular to the force.
`;
