export const Size = Object.freeze({ Small: 'small', Large: 'large' })

export class Vehicle {
  constructor(plate, size) {
    this.plate = plate
    this.size = size
  }
}

export class Car extends Vehicle {
  constructor(plate) {
    super(plate, Size.Small)
  }
}

export class Truck extends Vehicle {
  constructor(plate) {
    super(plate, Size.Large)
  }
}
