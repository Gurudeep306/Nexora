export const title = (s: string): string => s.toUpperCase()

export function short(s: string): string {
  return s.length > 20 ? s.slice(0, 20) + '…' : s
}
