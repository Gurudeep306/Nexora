import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  player: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

class Player {
  scores = [];
  constructor(name) {
    this.name = name;
  }
  play(points) {
    this.scores.push(points);
  }
  text() {
    const n = this.scores.length;
    const sum = this.scores.reduce((a, b) => a + b, 0);
    const average = n === 0 ? 0 : sum / n;
    return this.name + ": " + n + " games, average " + average;
  }
}

for (const line of lines) {
  const [name, ...scores] = line.split(" ");
  const p = new Player(name);
  for (const s of scores) p.play(Number(s));
  console.log(p.text());
}
`,
  square: prog`
const fs = require("fs");
const lines = fs.readFileSync(0, "utf8").trim().split("\n");

class Rect {
  constructor(w, h) {
    this.w = w;
    this.h = h;
  }
  area() { return this.w * this.h; }
  text() { return this.w + " x " + this.h + " = " + this.area(); }
}

class Square extends Rect {
  constructor(side) {
    super(side, side);
  }
}

for (const line of lines) {
  const [kind, a, b] = line.split(" ");
  const shape = kind === "rect" ? new Rect(+a, +b) : new Square(+a);
  console.log(shape.text());
}
`,
  savings: prog`
const fs = require("fs");
const wishes = fs.readFileSync(0, "utf8").trim().split("\n").map(Number);

class Account {
  balance = 500;
  take(n) {
    if (n > this.balance) return false;
    this.balance -= n;
    return true;
  }
}

class Savings extends Account {
  take(n) {
    if (this.balance - n < 100) return false;
    return super.take(n);
  }
}

const mine = new Savings();
for (const n of wishes) {
  console.log(mine.take(n) ? "ok" : "no", mine.balance);
}
`,
  safe: prog`
const fs = require("fs");
const [code, ...tries] = fs.readFileSync(0, "utf8").trim().split("\n");

class Safe {
  #code;
  #wrong = 0;
  constructor(code) {
    this.#code = code;
  }
  enter(code) {
    if (this.#wrong === 3) return "blocked";
    if (code === this.#code) {
      this.#wrong = 0;
      return "open";
    }
    this.#wrong++;
    return "wrong";
  }
}

const safe = new Safe(code);
for (const t of tries) console.log(safe.enter(t));
`,
}
export default solutions
