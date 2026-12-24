import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
const goal = Number(require("fs").readFileSync(0, "utf8"));

let money = 1;
let days = 0;
while (money <= goal) {
  money *= 2;
  days++;
}
console.log(days);
`,
    'prints-money': prog`
const goal = Number(require("fs").readFileSync(0, "utf8"));

let money = 1;
let days = 0;
while (money < goal) {
  money *= 2;
  days++;
}
console.log(money);
`,
    'no-update': prog`
const goal = Number(require("fs").readFileSync(0, "utf8"));

let money = 1;
let days = 0;
while (money < goal) {
  days++;
}
console.log(days);
`,
  },
  table: {
    'stops-early': prog`
const n = Number(require("fs").readFileSync(0, "utf8"));

for (let i = 1; i <= 4; i++) {
  console.log(n * i);
}
`,
    'from-zero': prog`
const n = Number(require("fs").readFileSync(0, "utf8"));

for (let i = 0; i <= 4; i++) {
  console.log(n * i);
}
`,
    'six-lines': prog`
const n = Number(require("fs").readFileSync(0, "utf8"));

for (let i = 0; i <= 5; i++) {
  console.log(n * i);
}
`,
  },
  above: {
    'with-30': prog`
const temps = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const t of temps) {
  if (t >= 30) {
    console.log(t);
  }
}
`,
    'first-only': prog`
const temps = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const t of temps) {
  if (t > 30) {
    console.log(t);
    break;
  }
}
`,
    positions: prog`
const temps = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const [i, t] of temps.entries()) {
  if (t > 30) {
    console.log(i);
  }
}
`,
  },
  'first-negative': {
    value: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let at = 0;
for (const x of xs) {
  if (x < 0) {
    at = x;
    break;
  }
}
if (at != 0) {
  console.log(at);
} else {
  console.log("none");
}
`,
    last: prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let at = -1;
for (const [i, x] of xs.entries()) {
  if (x < 0) {
    at = i;
  }
}
if (at >= 0) {
  console.log(at);
} else {
  console.log("none");
}
`,
    'from-one': prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let at = -1;
for (const [i, x] of xs.entries()) {
  if (x < 0) {
    at = i + 1;
    break;
  }
}
if (at >= 0) {
  console.log(at);
} else {
  console.log("none");
}
`,
    'none-each': prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const [i, x] of xs.entries()) {
  if (x < 0) {
    console.log(i);
    break;
  } else {
    console.log("none");
  }
}
`,
    'none-after': prog`
const xs = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

for (const [i, x] of xs.entries()) {
  if (x < 0) {
    console.log(i);
    break;
  }
}
console.log("none");
`,
  },
  streak: {
    'all-days': prog`
const days = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let now = 0;
for (const d of days) {
  if (d === 1) {
    now++;
  }
}
console.log(now);
`,
    'last-one': prog`
const days = require("fs").readFileSync(0, "utf8").trim().split(/\s+/).map(Number);

let now = 0;
for (const d of days) {
  if (d === 1) {
    now++;
  } else {
    now = 0;
  }
}
console.log(now);
`,
  },
}
export default slips
