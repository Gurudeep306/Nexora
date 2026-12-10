import type { Pricing } from './pricing.js'

export class Weekend implements Pricing {
  constructor(private inner: Pricing) {}

  price(hours: number): number {
    return this.inner.price(hours) + 10
  }

  describe(hours: number): string {
    return `${this.inner.describe(hours)} + 10 weekend`
  }
}
