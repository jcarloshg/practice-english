/** Every distribution of the project. A new one gets a card on /distributions by adding it here. */
export const distributions = [
  {
    path: '/distributions/bernoulli',
    name: 'Bernoulli distribution',
    description: 'One trial with two outcomes: success with probability p, or failure with probability 1 − p.',
    formula: 'P(X = x) = pˣ · (1 − p)¹⁻ˣ',
  },
] as const
