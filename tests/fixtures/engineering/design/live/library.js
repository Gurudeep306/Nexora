class Book {
  constructor(title) {
    this.title = title
    this.borrower = null
  }

  isAvailable() {
    return this.borrower === null
  }

  checkout(member) {
    this.borrower = member
  }
}

class Member {
  constructor(name) {
    this.name = name
    this.books = []
  }

  take(book) {
    this.books.push(book)
  }
}

class Library {
  constructor() {
    this.books = new Map()
  }

  add(book) {
    this.books.set(book.title, book)
  }

  lend(member, title) {
    const book = this.books.get(title)
    if (!book.isAvailable()) return false
    book.checkout(member)
    member.take(book)
    return true
  }
}

const library = new Library()
library.add(new Book('Dune'))
const asha = new Member('Asha')
console.log(library.lend(asha, 'Dune'))
console.log(library.lend(asha, 'Dune'))
