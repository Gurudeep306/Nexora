export abstract class Bird {
  abstract move(): void
}

export class Penguin extends Bird {
  private depth = 0

  move(): void {
    this.depth = 5
  }
}

export class Sparrow extends Bird {
  private height = 0

  move(): void {
    this.height = 10
  }
}
