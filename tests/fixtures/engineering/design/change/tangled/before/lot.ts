export class Lot {
  private rate = 20

  leave(hours: number, kind: string): number {
    let fee = hours * this.rate
    if (kind === 'truck') fee = fee * 2
    return fee
  }
}
