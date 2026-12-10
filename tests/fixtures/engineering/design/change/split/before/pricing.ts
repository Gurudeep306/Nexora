export interface Pricing {
  price(hours: number): number
  describe(hours: number): string
}

export class Hourly implements Pricing {
  constructor(private rate: number) {}

  price(hours: number): number {
    return hours * this.rate
  }

  describe(hours: number): string {
    return `${hours} h at ${this.rate}`
  }
}
