import type { Vehicle } from './vehicle.js'

export interface PricingPolicy {
  price(v: Vehicle, minutes: number): number
}

export class HourlyPricing implements PricingPolicy {
  constructor(private rate: number) {}

  price(v: Vehicle, minutes: number): number {
    return Math.ceil(minutes / 60) * this.rate
  }
}
