export class Receipt {
  print(hours: number, kind: string, weekend: boolean): string {
    const rate = kind === 'truck' ? 40 : 20
    return `${hours} h at ${rate}${weekend ? ' + 10 weekend' : ''}`
  }
}
