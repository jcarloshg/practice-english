/** Events of one roll of a fair six-sided die. An event is the set of faces in it. */

export const FACES = [1, 2, 3, 4, 5, 6]

const where = (test: (face: number) => boolean) => FACES.filter(test)

export const complement = (a: number[]) => where((face) => !a.includes(face))
export const union = (a: number[], b: number[]) => where((face) => a.includes(face) || b.includes(face))
export const intersection = (a: number[], b: number[]) => where((face) => a.includes(face) && b.includes(face))

export const probability = (a: number[]) => a.length / FACES.length

export const mutuallyExclusive = (a: number[], b: number[]) => intersection(a, b).length === 0

/** P(A | B), or undefined when B cannot happen. */
export const conditional = (a: number[], b: number[]) => (b.length === 0 ? undefined : intersection(a, b).length / b.length)

/** P(A ∩ B) = P(A) · P(B), compared with whole numbers so that rounding cannot change the answer. */
export const independent = (a: number[], b: number[]) => intersection(a, b).length * FACES.length === a.length * b.length
