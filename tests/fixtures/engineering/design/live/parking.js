class Vehicle {
  constructor(plate) {
    this.plate = plate
  }
}

class Car extends Vehicle {
  size = 'small'
}

class Slot {
  constructor(id) {
    this.id = id
    this.holds = null
  }

  fits(vehicle) {
    return this.holds === null && vehicle.size === 'small'
  }
}

class ParkingLot {
  #slots = []

  constructor(count) {
    for (let i = 1; i <= count; i++) this.#slots.push(new Slot(i))
  }

  park(vehicle) {
    const slot = this.#slots.find((s) => s.fits(vehicle))
    slot.holds = vehicle
    return slot.id
  }
}

const lot = new ParkingLot(2)
const car = new Car('KA-01')
console.log(lot.park(car))
