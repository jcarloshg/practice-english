export interface Term {
  term: string
  /** LaTeX. Left out when the term has no formula or symbol. */
  notation?: string
  meaning: string
  example: string
}

const t = (term: string, notation: string | undefined, meaning: string, example: string): Term => ({ term, notation, meaning, example })
const r = String.raw

export const glossary: { title: string; terms: Term[] }[] = [
  {
    title: 'Probability basics',
    terms: [
      t('Experiment', undefined, 'An action whose result is not known in advance, such as tossing a coin.', 'You roll a fair six-sided die once. Before it lands you cannot know which face will come up, only which faces are possible.'),
      t('Trial', undefined, 'One run of an experiment. Repeating it gives more trials.', 'Each visitor who opens your shop page is one trial. With 100 visitors you have 100 trials, and each ends in its own outcome.'),
      t('Outcome', r`\omega`, 'One possible result of an experiment.', 'You roll the die and it shows 4. That single result is the outcome, ω = 4. Rolling again may give a different one.'),
      t('Sample space', r`\Omega`, 'The set of all possible outcomes.', 'For one die, Ω = {1, 2, 3, 4, 5, 6}. For two coin tosses, Ω = {HH, HT, TH, TT}, with H for heads and T for tails.'),
      t('Event', r`A \subseteq \Omega`, 'A set of outcomes we care about.', 'In a game you win with an even number. The event is A = {2, 4, 6}: it happens if the die shows any of those three.'),
      t('Probability', r`0 \le P(A) \le 1`, 'How likely an event is: 0 is impossible and 1 is certain.', 'A die has 6 equally likely faces and 3 are even, so P(even) = 3/6 = 0.5. Over many rolls, about half are even.'),
      t('Complement', r`P(A^{c}) = 1 - P(A)`, 'The event that A does not happen.', 'The chance of rolling a 6 is 1/6. So the chance of not rolling a 6 is 1 − 1/6 = 5/6, without adding up the other five faces.'),
      t('Union', r`\begin{aligned} P(A \cup B) &= P(A) + P(B) \\ &\quad - P(A \cap B) \end{aligned}`, 'A happens, or B happens, or both.', 'You win with an even number {2, 4, 6} or a number above 4 {5, 6}. The 6 is in both, so count it once: 3/6 + 2/6 − 1/6 = 4/6.'),
      t('Intersection', r`A \cap B`, 'A and B both happen.', 'To be both even and above 4, a die must show 6. So A ∩ B = {6} and its probability is 1/6.'),
      t('Mutually exclusive', r`A \cap B = \varnothing`, 'Two events that cannot happen together.', 'One roll cannot show both 2 and 5. So the chance of a 2 or a 5 is simply the sum: 1/6 + 1/6 = 2/6.'),
      t('Conditional probability', r`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`, 'Probability of A when B is known to have happened. It needs P(B) above 0.', 'A friend rolls a die and tells you the number is even. Only 2, 4 and 6 remain, so P(6 | even) = 1/3 instead of 1/6.'),
      t('Independence', r`P(A \cap B) = P(A)\,P(B)`, 'Knowing that one event happened does not change the probability of the other.', 'You toss a fair coin twice. The first result does not affect the second, so P(two heads) = 0.5 · 0.5 = 0.25.'),
      t("Bayes' theorem", r`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}`, 'Reverses a conditional probability.', '1 in 100 people are ill. A test finds 90% of the ill but also flags 9% of the healthy. Of 10,000 people, 90 ill and 891 healthy test positive, so P(ill | positive) = 90/981 ≈ 0.09.'),
    ],
  },
  {
    title: 'Counting',
    terms: [
      t('Factorial', r`n! = n (n-1) \cdots 1,\quad 0! = 1`, 'Ways to put n different items in order.', 'Four books can be ordered on a shelf in 4! = 4 · 3 · 2 · 1 = 24 ways: 4 choices for the first place, 3 for the next, and so on.'),
      t('Permutations', r`P(n, k) = \frac{n!}{(n-k)!}`, 'Ways to choose k of n items when the order matters.', 'Runners A, B and C compete for gold and silver. Order matters, so there are 3!/1! = 6 results: AB, BA, AC, CA, BC, CB.'),
      t('Combinations', r`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, 'Ways to choose k of n items when the order does not matter.', 'You pick 2 of 3 people (A, B, C) for a team. AB and BA are the same team, so there are only 3: AB, AC and BC.'),
    ],
  },
  {
    title: 'Random variables and distributions',
    terms: [
      t('Random variable', r`X`, 'A number that depends on the result of an experiment.', 'You toss a coin twice and let X be the number of heads. X is 0, 1 or 2, depending on what happens.'),
      t('Probability mass function', r`P(X = x)`, 'Probability of each value of a variable that takes separate values.', 'With X = heads in 2 tosses: P(X = 0) = 0.25, P(X = 1) = 0.5 and P(X = 2) = 0.25. Together they add up to 1.'),
      t('Probability density function', r`f(x)`, 'For a continuous variable: the area under it over an interval is the probability of that interval.', 'A bus arrives at any moment within 2 minutes, all equally likely, so f(x) = 0.5. The chance of waiting under 1 minute is the area 1 · 0.5 = 0.5.'),
      t('Cumulative distribution function', r`F(x) = P(X \le x)`, 'Probability that X is at most x.', 'For a die, F(2) = P(X ≤ 2) = 2/6, the chance of rolling 1 or 2. F(6) = 1 because every roll is at most 6.'),
      t('Uniform distribution', r`U \sim \mathrm{Uniform}(0, 1)`, 'Every value in an interval is equally likely. A simulation uses it to decide each outcome: success when U is below p.', 'With p = 0.3, a program picks U between 0 and 1. U = 0.12 is below 0.3, so it is a success. U = 0.85 is not, so it is a failure.'),
      t('Bernoulli distribution', r`X \sim \mathrm{Bernoulli}(p)`, 'One trial: 1 (success) with probability p, or 0 (failure).', 'A visitor opens your shop page. X = 1 if they buy, with probability 0.1, and X = 0 if they leave without buying, with probability 0.9.'),
      t('Binomial distribution', r`X \sim \mathrm{Bin}(n, p)`, 'Number of successes in n independent trials with the same p.', '100 visitors each buy independently with p = 0.1. The number of buyers is Bin(100, 0.1): 10 on average, and exactly 10 with probability ≈ 0.13.'),
      t('Binomial probability', r`P(X = k) = \binom{n}{k} p^{k} (1-p)^{n-k}`, 'Probability of exactly k successes in n independent trials.', 'With 100 visitors and p = 0.1, P(X = 10) counts the ways to pick the 10 buyers, times 0.1¹⁰ for them and 0.9⁹⁰ for the rest: about 0.13.'),
      t('Number of failures', r`n - x`, 'Trials that did not succeed, when x of n succeeded.', '13 of 100 visitors buy, so 100 − 13 = 87 leave without buying.'),
      t('Probability of success', r`p,\quad q = 1 - p`, 'p is the chance of success in one trial and q the chance of failure.', 'If 1 in 10 visitors buys, success means buying: p = 0.1. Failure is leaving without buying: q = 1 − 0.1 = 0.9.'),
    ],
  },
  {
    title: 'Center and spread',
    terms: [
      t('Expected value (mean)', r`\mu = E[X] = \sum_x x\,P(X = x)`, 'Long-run average of a discrete random variable.', 'For a fair die, μ = (1 + 2 + 3 + 4 + 5 + 6) / 6 = 3.5. No roll shows 3.5; it is the average over many rolls.'),
      t('Sample mean', r`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`, 'Average of the observed values.', 'You wait 2, 4 and 9 minutes for the bus on three days. The mean wait is (2 + 4 + 9) / 3 = 5 minutes.'),
      t('Median', r`\tilde{x}`, 'Middle value: half the data or probability is on each side.', 'Three salaries are 1, 3 and 80 thousand. Sorted, the middle one is 3. The mean is 28, pulled up by the one large value.'),
      t('Mode', r`\underset{x}{\arg\max}\; P(X = x)`, 'Most frequent or most probable value.', 'Shoe sizes sold today: 38, 40, 40, 42. Size 40 appears most often, so it is the mode: the one to keep in stock.'),
      t('Variance', r`\sigma^2 = E[(X - \mu)^2]`, 'Average squared distance from the mean.', 'A fair coin scored 0 or 1 has μ = 0.5. Both results are 0.5 away from it, so σ² = 0.5² = 0.25.'),
      t('Binomial mean', r`\mu = n\,p`, 'Average number of successes of a binomial variable.', 'With 100 visitors and p = 0.1, you expect μ = 100 · 0.1 = 10 buyers on average.'),
      t('Binomial median', r`\min \{ k : P(X \le k) \ge 0.5 \}`, 'First number of successes at which the cumulative probability reaches one half.', 'For Bin(100, 0.1), P(X ≤ 9) ≈ 0.45 and P(X ≤ 10) ≈ 0.58, so the median is 10.'),
      t('Binomial variance', r`\sigma^2 = n\,p\,(1-p)`, 'Variance of the number of successes of a binomial variable.', 'With 100 visitors and p = 0.1, σ² = 100 · 0.1 · 0.9 = 9, so σ = 3 buyers.'),
      t('Deviation from the mean', r`x - \mu`, 'How far a value is from the mean: positive above it, negative below it.', 'The mean is 10 buyers. A day with 13 buyers deviates by +3, and a day with 8 by −2.'),
      t('Sample variance', r`s^2 = \frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2`, 'Variance estimated from a sample. It needs at least two values.', 'Waits of 2, 4 and 9 minutes have mean 5. The squared distances are 9, 1 and 16, so s² = 26 / (3 − 1) = 13.'),
      t('Standard deviation', r`\sigma = \sqrt{\sigma^2}`, 'Spread in the same units as the data.', 'If waiting times have a variance of 9 minutes², then σ = √9 = 3 minutes: a typical distance from the average wait.'),
    ],
  },
  {
    title: 'Statistics and sampling',
    terms: [
      t('Population', r`N`, 'The whole group we want to know about; N is its size.', 'A shop wants to know how satisfied its customers are. The population is all 10,000 of them, so N = 10,000.'),
      t('Sample', r`n`, 'The part of the population we observe; n is its size.', 'Asking all 10,000 customers is too slow, so the shop surveys 200 chosen at random. Those 200 are the sample, n = 200.'),
      t('Parameter', r`\theta`, 'A number that describes the population, usually unknown.', 'The mean height of all 1,200 students in a school is a parameter. It has one fixed value, unknown until everyone is measured.'),
      t('Statistic (estimate)', r`\hat{\theta}`, 'A number computed from a sample to estimate a parameter.', 'You measure 30 random students and get a mean of 1.68 m. It estimates the parameter; another 30 students would give a slightly different value.'),
      t('Relative frequency', r`\hat{p} = \frac{\text{successes}}{\text{trials}}`, 'Share of trials that succeeded; an estimate of p.', '12 of 100 visitors buy, so the observed share is 12/100 = 0.12. It estimates the true buying probability, which could be 0.1.'),
      t('Law of large numbers', r`\hat{p} \to p \text{ as } n \to \infty`, 'With more independent trials, the observed share tends to the true probability.', 'Toss a fair coin 10 times and you may well get 70% heads. Toss it 10,000 times and the share will very likely be close to 50%.'),
    ],
  },
]
