export class Rectangle {
  protected width = 0
  protected height = 0

  setWidth(w: number): void {
    this.width = w
  }

  setHeight(h: number): void {
    this.height = h
  }

  area(): number {
    return this.width * this.height
  }
}

export class Square extends Rectangle {
  setWidth(w: number): void {
    this.width = w
    this.height = w
  }
}
