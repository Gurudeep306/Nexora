export class Receipt {
  print(hours: number, kind: string): string {
    const rate = kind === 'truck' ? 40 : 20
    return `${hours} h at ${rate}`
  }
}
