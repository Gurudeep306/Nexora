import type { Customer } from './customer.js'

export class Order {
  constructor(readonly customer: Customer, readonly amount: number) {}
}
