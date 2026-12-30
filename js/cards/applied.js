// Flashcards for Statistics and Mechanics. The format is explained in pure.js.
export const APPLIED = String.raw`
# stats:1.1
population ¦ L? ¦ What is a population in statistics? ¦ The whole set of people or items that you are interested in.
census ¦ L? ¦ What is a census? Give one advantage and one disadvantage. ¦ It measures or observes every member of the population.<br>Advantage: the result should be completely accurate.<br>Disadvantage: it takes a lot of time and money, and it cannot be used if testing destroys the items.
sampledef ¦ L? ¦ What is a sample? Give one advantage and one disadvantage. ¦ A smaller part of the population that is used to find out about the whole.<br>Advantage: it is quicker and cheaper than a census.<br>Disadvantage: it may not represent the population well.
frame ¦ L? ¦ What is a sampling frame? ¦ A list of all the sampling units in the population, for example a list of names or numbers.
srs ¦ L? ¦ What is a simple random sample, and how do you take one? ¦ Every sample of size $n$ has the same chance of being chosen. Number the sampling frame, then choose with random numbers and ignore repeats.
systematic ¦ L? ¦ How do you take a systematic sample? ¦ Order the list and find $k = \frac{\text{population size}}{\text{sample size}}$. Choose a random start from the first $k$, then take every $k$th item.
stratified ¦ L? ¦ How do you take a stratified sample? ¦ Divide the population into groups (strata). Take a random sample from each group, in proportion to its size.
stratnum ¦ L ¦ How many do you take from one stratum? ¦ $\frac{\text{number in stratum}}{\text{number in population}} \times \text{sample size}$
quota ¦ L? ¦ What is quota sampling? Give one disadvantage. ¦ An interviewer picks people until a set number in each group is reached.<br>Disadvantage: it is not random, so it can be biased.
opportunity ¦ L? ¦ What is opportunity (convenience) sampling? Give one disadvantage. ¦ You take the people or items that are available at the time and that fit what you need.<br>Disadvantage: it is unlikely to represent the population.
# stats:2.1
freqdens ¦ L ¦ Frequency density on a histogram ¦ $\text{frequency density} = \frac{\text{frequency}}{\text{class width}}$
histarea ¦ L ¦ What does the area of a bar on a histogram show? ¦ The area is proportional to the frequency:<br>$\text{area} = k \times \text{frequency}$
# stats:2.2
explan ¦ L? ¦ Which variable goes on which axis of a scatter diagram? ¦ The explanatory (independent) variable goes on the $x$-axis. The response (dependent) variable goes on the $y$-axis.
extrap ¦ L? ¦ What is extrapolation, and why is it unreliable? ¦ It is a prediction outside the range of the data. The pattern may not continue there.
reggrad ¦ L? ¦ The regression line is $y = a + bx$. What does $b$ tell you? ¦ When $x$ goes up by $1$, $y$ changes by $b$ on average. In an answer, use the context and the units.
causation ¦ L? ¦ Two variables have a strong correlation. Does one cause the other? ¦ Not necessarily. Both may depend on a third variable, or it may be by chance.
# stats:2.2b
regloglog ¦ L ¦ The regression line of $\log y$ on $\log x$ is $\log y = a + b\log x$, with logs to base $10$. Write $y$ in terms of $x$. ¦ $y = 10^a x^b$
regloglin ¦ L ¦ The regression line of $\log y$ on $x$ is $\log y = a + bx$, with logs to base $10$. Write $y$ in terms of $x$. ¦ $y = 10^a \times (10^b)^x$
# stats:2.3
mean ¦ L ¦ The mean of data in a frequency table ¦ $\bar{x} = \frac{\sum fx}{\sum f}$
sxx ¦ B8 ¦ $S_{xx}$ in terms of $\sum x^2$, $\sum x$ and $n$ ¦ $S_{xx} = \sum x^2 - \frac{(\sum x)^2}{n}$
sd ¦ B8 ¦ The standard deviation in terms of $\sum x^2$, $\bar{x}$ and $n$ ¦ $\sqrt{\frac{\sum x^2}{n} - \bar{x}^2}$
iqr ¦ B8 ¦ The interquartile range ¦ $\text{IQR} = Q_3 - Q_1$
codemean ¦ L ¦ Data is coded with $y = \frac{x - a}{b}$. Find $\bar{x}$ from $\bar{y}$. ¦ $\bar{x} = b\bar{y} + a$
codesd ¦ L ¦ Data is coded with $y = \frac{x - a}{b}$, where $b > 0$. Find $\sigma_x$ from $\sigma_y$. ¦ $\sigma_x = b\sigma_y$. The $a$ has no effect on the spread.
# stats:2.4
outlier ¦ L? ¦ A common rule for outliers that uses the quartiles ¦ A value is an outlier if it is more than $1.5 \times \text{IQR}$ above $Q_3$ or below $Q_1$. The question gives the rule to use.
anomaly ¦ L? ¦ What is an anomaly, and what does "cleaning data" mean? ¦ An anomaly is a value that is clearly a mistake. Cleaning the data means removing anomalies and dealing with missing values.
compare ¦ L? ¦ How do you compare two sets of data? ¦ Compare one average and one measure of spread, both in context. Use the median with the IQR, or the mean with the standard deviation.
# stats:3.1
mutex ¦ L ¦ $A$ and $B$ are mutually exclusive. What are $P(A \cap B)$ and $P(A \cup B)$? ¦ $P(A \cap B) = 0$<br>$P(A \cup B) = P(A) + P(B)$
indep ¦ B7 ¦ $A$ and $B$ are independent. What is $P(A \cap B)$? ¦ $P(A \cap B) = P(A) \times P(B)$
# stats:3.2
addprob ¦ B7 ¦ $P(A \cup B)$ for any two events ¦ $P(A \cup B) = P(A) + P(B) - P(A \cap B)$
complement ¦ B7 ¦ $P(A')$ ¦ $P(A') = 1 - P(A)$
# stats:3.2b
condprob ¦ B7 ¦ $P(A \cap B)$ with a conditional probability, and $P(B \mid A)$ from it ¦ $P(A \cap B) = P(A)P(B \mid A)$<br>$P(B \mid A) = \frac{P(A \cap B)}{P(A)}$
bayes ¦ B7 ¦ $P(A \mid B)$ from $P(B \mid A)$ and $P(B \mid A')$ ¦ $P(A \mid B) = \frac{P(B \mid A)P(A)}{P(B \mid A)P(A) + P(B \mid A')P(A')}$
condindep ¦ B7 ¦ How do conditional probabilities show that $A$ and $B$ are independent? ¦ $P(A \mid B) = P(A)$ and $P(B \mid A) = P(B)$
# stats:4.1
unifdisc ¦ L ¦ $X$ has a discrete uniform distribution with $n$ values. What is $P(X = x)$? ¦ $\frac{1}{n}$ for each value
probsum ¦ L ¦ What do all the probabilities of a discrete random variable add up to? ¦ $\sum P(X = x) = 1$
# stats:4.1b
binomcond ¦ L? ¦ The four conditions for a binomial distribution ¦ 1. There is a fixed number of trials.<br>2. Each trial has two outcomes, success or failure.<br>3. The trials are independent.<br>4. The probability of success is constant.
binompmf ¦ B8 ¦ $X \sim B(n, p)$. What is $P(X = x)$? ¦ $P(X = x) = \binom{n}{x}p^x(1 - p)^{n-x}$
binommean ¦ B8 ¦ The mean and the variance of $B(n, p)$ ¦ Mean: $np$<br>Variance: $np(1 - p)$
# stats:4.2
normalshape ¦ L ¦ Where are the points of inflection of the $N(\mu, \sigma^2)$ curve? ¦ At $x = \mu - \sigma$ and $x = \mu + \sigma$
normal68 ¦ L ¦ About how much of a normal distribution is within $1$, $2$ and $3$ standard deviations of the mean? ¦ $1$: about $68\%$<br>$2$: about $95\%$<br>$3$: about $99.7\%$
zscore ¦ L ¦ Change $X \sim N(\mu, \sigma^2)$ to the standard normal variable $Z$. ¦ $Z = \frac{X - \mu}{\sigma}$
# stats:4.2b
normapprox ¦ L ¦ Which normal distribution approximates $B(n, p)$? ¦ $N(\mu, \sigma^2)$ with $\mu = np$ and $\sigma^2 = np(1 - p)$
normcond ¦ L? ¦ When can a normal distribution approximate $B(n, p)$ well? ¦ When $n$ is large and $p$ is close to $0.5$.
contcorr ¦ L ¦ $X$ is binomial and $Y$ is its normal approximation. Use a continuity correction for $P(X \le k)$ and $P(X \ge k)$. ¦ $P(X \le k) \approx P(Y < k + 0.5)$<br>$P(X \ge k) \approx P(Y > k - 0.5)$
# stats:4.3
whynormal ¦ L? ¦ What makes a normal distribution a suitable model? ¦ The variable is continuous, the data is symmetrical and bell-shaped around the mean, and almost all of it is within $3$ standard deviations.
# stats:5.1
hypotheses ¦ L? ¦ What are the null and the alternative hypotheses? ¦ $H_0$ is what you assume to be true.<br>$H_1$ says how the parameter has changed if $H_0$ is wrong.
siglevel ¦ L? ¦ What is the significance level of a test? ¦ The probability of rejecting $H_0$ when it is true.
critregion ¦ L? ¦ What is the critical region? ¦ The values of the test statistic for which you reject $H_0$.
critvalue ¦ L? ¦ What is the critical value? ¦ The first value to be inside the critical region.
pvalue ¦ L? ¦ What is a $p$-value, and when do you reject $H_0$? ¦ It is the probability of the observed result or a more extreme one, if $H_0$ is true. Reject $H_0$ if it is smaller than the significance level.
actualsig ¦ L? ¦ What is the actual significance level of a binomial test? ¦ The probability of the critical region if $H_0$ is true. It is often less than the level in the question, because the values are discrete.
twotail ¦ L? ¦ What is different in a two-tailed test? ¦ $H_1$ uses $\ne$. Half of the significance level goes in each tail.
conclusion ¦ L? ¦ What must the conclusion of a hypothesis test contain? ¦ 1. Whether you reject $H_0$, with the comparison.<br>2. What this means in the context. Say "there is evidence" or "there is not enough evidence". Never say "this proves".
# stats:5.1b
pmcchyp ¦ L? ¦ The hypotheses to test for positive correlation ¦ $H_0: \rho = 0$<br>$H_1: \rho > 0$
pmccrange ¦ L ¦ Which values can $r$ take, and what do the ends mean? ¦ $-1 \le r \le 1$<br>$1$ and $-1$ mean that all the points are on a straight line.
pmcctable ¦ B37? ¦ Where do you find the critical value of $r$? ¦ In the table on page 37 of the booklet. Use the sample size and the significance level for one tail.
# stats:5.2
binomhyp ¦ L? ¦ The hypotheses to test if a proportion $p$ has gone down from $0.3$ ¦ $H_0: p = 0.3$<br>$H_1: p < 0.3$
# stats:5.3
samplemean ¦ B8 ¦ $X \sim N(\mu, \sigma^2)$. What is the distribution of the mean $\bar{X}$ of a sample of size $n$? ¦ $\bar{X} \sim N\left(\mu, \frac{\sigma^2}{n}\right)$<br>The booklet writes it as $\frac{\bar{X} - \mu}{\sigma / \sqrt{n}} \sim N(0, 1)$.
# maths:6.1
kmh ¦ L ¦ Change km h⁻¹ to m s⁻¹ ¦ Multiply by $\frac{1000}{3600}$, or divide by $3.6$.
newtonunit ¦ L? ¦ The newton in base units ¦ $1$ N is $1$ kg m s⁻². It gives a mass of $1$ kg an acceleration of $1$ m s⁻².
# maths:7.1
dispdist ¦ L? ¦ What is the difference between distance and displacement? ¦ Distance is the total length of the path, and it is a scalar. Displacement is the change of position in a direction, and it is a vector.
# maths:7.2
stgrad ¦ L ¦ What does the gradient of a displacement-time graph show? ¦ The velocity
vtgrad ¦ L ¦ What do the gradient and the area of a velocity-time graph show? ¦ Gradient: the acceleration<br>Area between the graph and the $t$-axis: the displacement
# maths:7.3
suvat1 ¦ B8 ¦ Constant acceleration: the formula without $s$ ¦ $v = u + at$
suvat2 ¦ B8 ¦ Constant acceleration: the formula without $v$ ¦ $s = ut + \frac{1}{2}at^2$
suvat3 ¦ B8 ¦ Constant acceleration: the formula without $u$ ¦ $s = vt - \frac{1}{2}at^2$
suvat4 ¦ B8 ¦ Constant acceleration: the formula without $t$ ¦ $v^2 = u^2 + 2as$
suvat5 ¦ B8 ¦ Constant acceleration: the formula without $a$ ¦ $s = \frac{1}{2}(u + v)t$
# maths:7.3b
constvel ¦ L ¦ A particle starts at $\mathbf{r}_0$ and moves with constant velocity $\mathbf{v}$. Find its position after time $t$. ¦ $\mathbf{r} = \mathbf{r}_0 + \mathbf{v}t$
suvatvec ¦ L ¦ Constant acceleration with vectors: $\mathbf{v}$ and $\mathbf{r}$ after time $t$, from the origin ¦ $\mathbf{v} = \mathbf{u} + \mathbf{a}t$<br>$\mathbf{r} = \mathbf{u}t + \frac{1}{2}\mathbf{a}t^2$
# maths:7.4
calcdown ¦ L? ¦ Find velocity and acceleration from displacement $r$. ¦ $v = \frac{dr}{dt}$<br>$a = \frac{dv}{dt} = \frac{d^2r}{dt^2}$
calcup ¦ L? ¦ Find velocity from acceleration, and displacement from velocity. ¦ $v = \int a\,dt$<br>$r = \int v\,dt$<br>Use the starting values to find each constant.
# maths:7.4b
vecdiff ¦ L? ¦ How do you differentiate or integrate a vector like $f(t)\mathbf{i} + g(t)\mathbf{j}$? ¦ Do each component separately. When you integrate, the constant is a vector.
# maths:7.5
projcomp ¦ L ¦ A particle is projected with speed $u$ at angle $\alpha$ above the horizontal. Find the components of its first velocity. ¦ Horizontal: $u\cos\alpha$<br>Vertical: $u\sin\alpha$
projmodel ¦ L? ¦ What are the horizontal and the vertical acceleration of a projectile? ¦ Horizontal: $0$, so the horizontal velocity is constant.<br>Vertical: $g$ downwards.
projtime ¦ L ¦ Projectile from level ground at angle $\alpha$: the time of flight (be able to derive it) ¦ $T = \frac{2u\sin\alpha}{g}$
projrange ¦ L ¦ Projectile from level ground at angle $\alpha$: the range (be able to derive it) ¦ $R = \frac{u^2\sin 2\alpha}{g}$
projheight ¦ L ¦ Projectile at angle $\alpha$: the greatest height above the start (be able to derive it) ¦ $H = \frac{u^2\sin^2\alpha}{2g}$
projpath ¦ L ¦ Projectile from the origin at angle $\alpha$: the equation of the path (be able to derive it) ¦ $y = x\tan\alpha - \frac{gx^2}{2u^2\cos^2\alpha}$
# maths:8.1
newton1 ¦ L? ¦ State Newton's first law. ¦ An object stays at rest, or moves with constant velocity, unless a resultant force acts on it.
lightinext ¦ L? ¦ What do "light" and "inextensible" mean for a string? ¦ Light: the mass is ignored, so the tension is the same all along the string.<br>Inextensible: the string does not stretch, so connected particles have the same acceleration.
particle ¦ L? ¦ What do you assume when you model an object as a particle? ¦ All its mass is at one point. You ignore its size, air resistance and any turning.
smoothpulley ¦ L? ¦ What does "smooth" mean for a pulley and for a surface? ¦ Pulley: the tension is the same on both sides.<br>Surface: there is no friction.
# maths:8.2
slopecomp ¦ L ¦ The components of the weight $mg$ on a slope at angle $\alpha$ to the horizontal ¦ Down the slope: $mg\sin\alpha$<br>Perpendicular to the slope: $mg\cos\alpha$
# maths:8.2a
newton2 ¦ L ¦ State Newton's second law as a formula. ¦ $F = ma$, where $F$ is the resultant force.
# maths:8.3
weight ¦ L ¦ The weight of a mass $m$ ¦ $W = mg$
# maths:8.4
newton3 ¦ L? ¦ State Newton's third law. ¦ When two objects are in contact, each one puts a force on the other. The two forces have the same size and opposite directions.
# maths:8.4b
connected ¦ L? ¦ Two particles are connected by a string that is tight. How do you find the acceleration and the tension? ¦ Write $F = ma$ for each particle, along its own direction of motion. Both have the same acceleration, and the same tension if the string is light. Solve the two equations together.
# maths:8.5
resultant ¦ L ¦ Perpendicular forces $X$ and $Y$ act on a particle. Find the size of the resultant and its angle $\theta$ with $X$. ¦ $R = \sqrt{X^2 + Y^2}$<br>$\tan\theta = \frac{Y}{X}$
equilib ¦ L? ¦ When is a particle in equilibrium? ¦ When the resultant force is zero. Resolve in two directions, and each total is $0$.
# maths:8.6
friction ¦ L ¦ Friction on a rough surface: the general rule ¦ $F \le \mu R$
limiting ¦ L? ¦ When is $F = \mu R$? ¦ When the object is moving, or when it is on the point of moving (limiting equilibrium).
slipangle ¦ L ¦ An object on a rough slope is on the point of sliding under its own weight. How are $\mu$ and the angle $\alpha$ connected? ¦ $\mu = \tan\alpha$
# maths:9.1
moment ¦ L ¦ The moment of a force $F$ about a point ¦ $\text{moment} = F \times d$<br>where $d$ is the perpendicular distance from the point to the line of the force.
rigideq ¦ L? ¦ When is a rigid body in equilibrium? ¦ When the resultant force is zero in every direction, and the total moment about any point is zero.
uniform ¦ L? ¦ What does "uniform" mean for a rod or a ladder? ¦ The weight acts at the middle.
tilting ¦ L? ¦ A beam on two supports is about to tilt about one of them. What do you know? ¦ The reaction at the other support is $0$.
# maths:9.1b
smoothwall ¦ L? ¦ A ladder leans on a smooth wall. Which force does the wall give? ¦ Only a normal reaction, perpendicular to the wall. There is no friction there.
`;
