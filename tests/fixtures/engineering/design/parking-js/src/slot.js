export class Slot {
  constructor(id, size) {
    this.id = id
    this.size = size
    this.holds = null
  }

  fits(vehicle) {
    return this.holds === null && this.size === vehicle.size
  }
}
