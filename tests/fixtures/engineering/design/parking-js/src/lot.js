import { Slot } from './slot.js'
import { Ticket } from './ticket.js'
import { Size } from './vehicle.js'

export class ParkingLot {
  constructor(pricing, count) {
    this.pricing = pricing
    this.slots = []
    this.open = new Map()
    for (let i = 0; i < count; i++) this.slots.push(new Slot(i, i % 3 === 0 ? Size.Large : Size.Small))
  }

  park(vehicle, now) {
    const slot = this.slots.find((s) => s.fits(vehicle))
    if (!slot) return null
    slot.holds = vehicle
    const ticket = new Ticket(vehicle.plate, slot, now)
    this.open.set(vehicle.plate, ticket)
    return ticket
  }

  leave(plate, now) {
    const ticket = this.open.get(plate)
    if (!ticket) throw new Error('no ticket')
    this.open.delete(plate)
    const fee = this.pricing.price(ticket.slot.holds, now - ticket.start)
    ticket.slot.holds = null
    return fee
  }
}
