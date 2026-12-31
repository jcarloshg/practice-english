/** Up to 4 decimals, without trailing zeros. */
export const short = (value: number) => String(Number(value.toFixed(4)))
