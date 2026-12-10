export enum Size {
  Small,
  Large,
}

export interface Vehicle {
  readonly plate: string
  size: Size
}

export class Car implements Vehicle {
  size = Size.Small
  constructor(public readonly plate: string) {}
}

export class Truck implements Vehicle {
  size = Size.Large
  constructor(public readonly plate: string) {}
}
