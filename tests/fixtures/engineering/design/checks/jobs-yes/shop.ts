export class Shop {
  private items: string[] = []
  private prices = new Map<string, number>()
  private outbox: string[] = []
  private sender = 'shop@example.test'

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

  sendReceipt(to: string): void {
    this.outbox.push(`${this.sender} → ${to}: receipt`)
  }

  sendReminder(to: string): void {
    this.outbox.push(`${this.sender} → ${to}: reminder`)
  }
}
