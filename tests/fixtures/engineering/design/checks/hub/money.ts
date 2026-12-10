export class Money {
  constructor(readonly paise: number) {}

  plus(o: Money): Money {
    return new Money(this.paise + o.paise)
  }
}
