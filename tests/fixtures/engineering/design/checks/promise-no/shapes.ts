export class Rectangle {
  protected width = 0
  protected height = 0

  setWidth(w: number): void {
    this.width = w
  }

  area(): number {
    return this.width * this.height
  }
}

export class Square {
  private side = 0

  setSide(s: number): void {
    this.side = s
  }
}

export class Banner extends Rectangle {
  setWidth(w: number): void {
    this.width = Math.max(w, 100)
  }
}
