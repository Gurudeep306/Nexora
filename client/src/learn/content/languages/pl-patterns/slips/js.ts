import type { PackSlips } from '../../pack'
import { BT, prog } from '../../prog'

/** Patterns: the wrong programs each task has a reply for, in JavaScript. Only the checker reads them. */
const slips: PackSlips = {
  rect: {
    swapped: prog`
const [rows, cols] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
for (let r = 1; r <= cols; r++) {
  for (let c = 1; c <= rows; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
    each: prog`
const [rows, cols] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
for (let r = 1; r <= rows; r++) {
  for (let c = 1; c <= cols; c++) {
    process.stdout.write("*");
    console.log();
  }
}
`,
    short: prog`
const [rows, cols] = require("fs").readFileSync(0, "utf8").split(" ").map(Number);
for (let r = 1; r < rows; r++) {
  for (let c = 1; c < cols; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  },
  down: {
    less: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
    square: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  },
  pyramid: {
    even: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= 2 * r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
    slope: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= 2 * r - 1; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
    narrow: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n - r; c++) {
    process.stdout.write(" ");
  }
  for (let c = 1; c <= r; c++) {
    process.stdout.write("*");
  }
  console.log();
}
`,
  },
  table: {
    plus: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(${BT}${'$'}{String(r + c).padStart(4)}${BT});
  }
  console.log();
}
`,
    width: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(${BT}${'$'}{r * c} ${BT});
  }
  console.log();
}
`,
    row: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    process.stdout.write(${BT}${'$'}{String(r).padStart(4)}${BT});
  }
  console.log();
}
`,
  },
  frame: {
    corners: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if ((r === 1 || r === n) && (c === 1 || c === n)) {
      process.stdout.write("*");
    } else {
      process.stdout.write(" ");
    }
  }
  console.log();
}
`,
    hole: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
for (let r = 1; r <= n; r++) {
  for (let c = 1; c <= n; c++) {
    if (r === 1 || r === n || c === 1 || c === n) {
      process.stdout.write("*");
    }
  }
  console.log();
}
`,
  },
}
export default slips
