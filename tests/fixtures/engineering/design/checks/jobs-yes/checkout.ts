import { Shop } from './shop.js'

export class Checkout {
  constructor(private shop: Shop) {}

  buy(name: string, price: number): number {
    this.shop.addItem(name, price)
    return this.shop.total()
  }
}
