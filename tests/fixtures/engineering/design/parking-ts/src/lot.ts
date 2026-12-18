import type { PricingPolicy } from './pricing.js'
import { Slot } from './slot.js'
import { Ticket } from './ticket.js'
import { Size, type Vehicle } from './vehicle.js'

export class ParkingLot {
  private slots: Slot[] = []
  private open = new Map<string, Ticket>()

  constructor(private pricing: PricingPolicy, count: number) {
    for (let i = 0; i < count; i++) this.slots.push(new Slot(i, i % 3 === 0 ? Size.Large : Size.Small))
  }

  park(v: Vehicle, now: number): Ticket | null {
    const slot = this.slots.find((s) => s.fits(v))
    if (!slot) return null
    slot.holds = v
    const ticket = new Ticket(v.plate, slot, now)
    this.open.set(v.plate, ticket)
    return ticket
  }

  leave(plate: string, now: number): number {
    const ticket = this.open.get(plate)
    if (!ticket) throw new Error('no ticket')
    this.open.delete(plate)
    const fee = this.pricing.price(ticket.slot.holds!, now - ticket.start)
    ticket.slot.holds = null
    return fee
  }
}
