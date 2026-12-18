import type { Order } from './order.js'

export class Shipping {
  constructor(private order: Order) {}

  label(): string {
    return this.order.customer.address.line()
  }

  city(o: Order): string {
    return o.buyer().home().city()
  }
}
