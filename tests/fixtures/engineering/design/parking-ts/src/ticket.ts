import type { Slot } from './slot.js'

export class Ticket {
  constructor(
    readonly plate: string,
    readonly slot: Slot,
    readonly start: number,
  ) {}
}
