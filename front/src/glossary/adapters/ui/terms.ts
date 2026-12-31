export interface Term {
  term: string
  /** LaTeX */
  notation: string
  meaning: string
}

const t = (term: string, notation: string, meaning: string): Term => ({ term, notation, meaning })
const r = String.raw

export const glossary: { title: string; terms: Term[] }[] = [
  {
    title: 'Probability basics',
    terms: [
      t('Experiment', r`\text{—}`, 'An action whose result is not known in advance, such as tossing a coin.'),
      t('Outcome', r`\omega`, 'One possible result of an experiment.'),
      t('Sample space', r`\Omega`, 'The set of all possible outcomes.'),
      t('Event', r`A \subseteq \Omega`, 'A set of outcomes we care about.'),
      t('Probability', r`0 \le P(A) \le 1`, 'How likely an event is: 0 is impossible and 1 is certain.'),
      t('Complement', r`P(A^{c}) = 1 - P(A)`, 'The event that A does not happen.'),
      t('Union', r`P(A \cup B) = P(A) + P(B) - P(A \cap B)`, 'A happens, or B happens, or both.'),
      t('Intersection', r`A \cap B`, 'A and B both happen.'),
      t('Mutually exclusive', r`A \cap B = \varnothing`, 'Two events that cannot happen together.'),
      t('Conditional probability', r`P(A \mid B) = \frac{P(A \cap B)}{P(B)}`, 'Probability of A when B is known to have happened. It needs P(B) above 0.'),
      t('Independence', r`P(A \cap B) = P(A)\,P(B)`, 'Knowing that one event happened does not change the probability of the other.'),
      t("Bayes' theorem", r`P(A \mid B) = \frac{P(B \mid A)\,P(A)}{P(B)}`, 'Reverses a conditional probability.'),
    ],
  },
  {
    title: 'Counting',
    terms: [
      t('Factorial', r`n! = n (n-1) \cdots 1,\quad 0! = 1`, 'Ways to put n different items in order.'),
      t('Permutations', r`P(n, k) = \frac{n!}{(n-k)!}`, 'Ways to choose k of n items when the order matters.'),
      t('Combinations', r`\binom{n}{k} = \frac{n!}{k!\,(n-k)!}`, 'Ways to choose k of n items when the order does not matter.'),
    ],
  },
  {
    title: 'Random variables and distributions',
    terms: [
      t('Random variable', r`X`, 'A number that depends on the result of an experiment.'),
      t('Probability mass function', r`P(X = x)`, 'Probability of each value of a variable that takes separate values.'),
      t('Probability density function', r`f(x)`, 'For a continuous variable: the area under it over an interval is the probability of that interval.'),
      t('Cumulative distribution function', r`F(x) = P(X \le x)`, 'Probability that X is at most x.'),
      t('Bernoulli distribution', r`X \sim \mathrm{Bernoulli}(p)`, 'One trial: 1 (success) with probability p, or 0 (failure).'),
      t('Binomial distribution', r`X \sim \mathrm{Bin}(n, p)`, 'Number of successes in n independent trials with the same p.'),
      t('Probability of success', r`p,\quad q = 1 - p`, 'p is the chance of success in one trial and q the chance of failure.'),
    ],
  },
  {
    title: 'Center and spread',
    terms: [
      t('Expected value (mean)', r`\mu = E[X] = \sum_x x\,P(X = x)`, 'Long-run average of a discrete random variable.'),
      t('Sample mean', r`\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i`, 'Average of the observed values.'),
      t('Median', r`\tilde{x}`, 'Middle value: half the data or probability is on each side.'),
      t('Mode', r`\text{—}`, 'Most frequent or most probable value.'),
      t('Variance', r`\sigma^2 = E[(X - \mu)^2]`, 'Average squared distance from the mean.'),
      t('Sample variance', r`s^2 = \frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2`, 'Variance estimated from a sample. It needs at least two values.'),
      t('Standard deviation', r`\sigma = \sqrt{\sigma^2}`, 'Spread in the same units as the data.'),
    ],
  },
  {
    title: 'Statistics and sampling',
    terms: [
      t('Population', r`N`, 'The whole group we want to know about; N is its size.'),
      t('Sample', r`n`, 'The part of the population we observe; n is its size.'),
      t('Parameter', r`\theta`, 'A number that describes the population, usually unknown.'),
      t('Statistic (estimate)', r`\hat{\theta}`, 'A number computed from a sample to estimate a parameter.'),
      t('Relative frequency', r`\hat{p} = \frac{\text{successes}}{\text{trials}}`, 'Share of trials that succeeded; an estimate of p.'),
      t('Law of large numbers', r`\hat{p} \to p \text{ as } n \to \infty`, 'With more independent trials, the observed share tends to the true probability.'),
    ],
  },
]
