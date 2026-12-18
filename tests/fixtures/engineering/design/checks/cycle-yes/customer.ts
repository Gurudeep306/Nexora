import { Order } from './order.js'

export class Customer {
  orders: Order[] = []

  place(amount: number): Order {
    const o = new Order(this, amount)
    this.orders.push(o)
    return o
  }
}
