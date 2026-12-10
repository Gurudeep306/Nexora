class Person {
  constructor(name) {
    this.name = name
  }
}

class Expense {
  constructor(payer, amount, among) {
    this.payer = payer
    this.amount = amount
    this.among = among
  }

  shareOf(person) {
    return this.among.includes(person) ? this.amount / this.among.length : 0
  }
}

class Group {
  expenses = []

  add(expense) {
    this.expenses.push(expense)
  }

  owes(person) {
    let total = 0
    for (const e of this.expenses) {
      total += e.shareOf(person)
      if (e.payer === person) total -= e.amount
    }
    return total
  }
}

const ravi = new Person('Ravi')
const meera = new Person('Meera')
const trip = new Group()
trip.add(new Expense(ravi, 300, [ravi, meera]))
console.log(trip.owes(meera))
