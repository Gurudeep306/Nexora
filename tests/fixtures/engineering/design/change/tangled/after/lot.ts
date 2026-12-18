export class Lot {
  private rate = 20

  leave(hours: number, kind: string, weekend: boolean): number {
    let fee = hours * this.rate
    if (kind === 'truck') fee = fee * 2
    if (weekend) fee = fee + 10
    return fee
  }
}
