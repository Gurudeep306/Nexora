export class Bird {
  protected height = 0

  fly(): void {
    this.height = 10
  }
}

export class Penguin extends Bird {
  fly(): void {
    throw new Error('penguins cannot fly')
  }
}
