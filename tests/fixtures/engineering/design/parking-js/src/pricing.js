export class HourlyPricing {
  #rate

  constructor(rate) {
    this.#rate = rate
  }

  price(vehicle, minutes) {
    return Math.ceil(minutes / 60) * this.#rate
  }
}
