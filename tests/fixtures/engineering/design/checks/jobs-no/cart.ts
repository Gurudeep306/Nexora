export class Cart {
  private items: string[] = []
  private prices = new Map<string, number>()

  addItem(name: string, price: number): void {
    this.items.push(name)
    this.prices.set(name, price)
  }

  removeItem(name: string): void {
    this.items = this.items.filter((x) => x !== name)
  }

  total(): number {
    return this.items.reduce((s, x) => s + (this.prices.get(x) ?? 0), 0)
  }

  describe(): string {
    return `${this.count()} items, ${this.total()}`
  }

  count(): number {
    return this.items.length
  }
}
