/* How the figures of chapters 9 and 10 write numbers. */
export const num = (n: number) => n.toLocaleString('en-IN')
export const ms = (v: number) => `${v >= 100 ? Math.round(v) : Math.round(v * 100) / 100}`
export const more = (n: number, one: string, many = `${one}s`) => `${num(n)} ${n === 1 ? one : many}`
