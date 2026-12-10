import { Shop } from './shop.js'

export class Reminders {
  constructor(private shop: Shop) {}

  nudge(to: string): void {
    this.shop.sendReminder(to)
  }
}
