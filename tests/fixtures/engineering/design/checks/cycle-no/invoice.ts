import type { Order } from './order.js'

export class Invoice {
  constructor(readonly order: Order) {}
}
