import type { Order } from './order.js'

export class Shipping {
  constructor(private order: Order) {}

  label(): string {
    return this.order.shippingLine()
  }

  words(o: Order): string[] {
    return o.note.trim().split(' ')
  }
}
