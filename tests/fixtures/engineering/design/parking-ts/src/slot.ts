import { Size, type Vehicle } from './vehicle.js'

export class Slot {
  holds: Vehicle | null = null
  constructor(readonly id: number, readonly size: Size) {}

  fits(v: Vehicle): boolean {
    return !this.holds && (this.size === Size.Large || v.size === Size.Small)
  }
}
