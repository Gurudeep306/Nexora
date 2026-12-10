import type { Pricing } from './pricing.js'

export class Lot {
  constructor(private pricing: Pricing) {}

  leave(hours: number): number {
    return this.pricing.price(hours)
  }
}
