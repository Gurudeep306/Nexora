import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  wrap: prog`
const fs = require("fs");
const dishes = fs.readFileSync(0, "utf8").trim().split("\n");

function oven(dish, cb) {
  setTimeout(() => {
    if (dish === "stone") cb(new Error("cannot bake " + dish));
    else cb(null, dish + " is ready");
  }, 5);
}

function bake(dish) {
  return new Promise((yes, no) => {
    oven(dish, (err, result) => {
      if (err) no(err);
      else yes(result);
    });
  });
}

for (const dish of dishes) {
  bake(dish).then(
    (result) => console.log(result),
    (err) => console.log("sorry:", err.message),
  );
}
`,
  'in-order': prog`
const fs = require("fs");
const names = fs.readFileSync(0, "utf8").trim().split(" ");

function load(name) {
  return new Promise((yes) => {
    setTimeout(() => yes(name.length), 50 - 8 * name.length);
  });
}

async function main() {
  let total = 0;
  for (const name of names) {
    const size = await load(name);
    console.log(name, size);
    total += size;
  }
  console.log("total", total);
}
main();
`,
  retry: prog`
const fs = require("fs");
const [fails, n] = fs.readFileSync(0, "utf8").split(" ").map(Number);

let tries = 0;
async function ask() {
  tries++;
  if (tries <= fails) throw new Error("try " + tries + " failed");
  return "answer on try " + tries;
}

async function retry(f, n) {
  for (let i = 1; i <= n; i++) {
    try {
      return await f();
    } catch (e) {
      if (i === n) throw e;
    }
  }
}

retry(ask, n).then(
  (x) => console.log(x),
  (e) => console.log("gave up:", e.message),
);
`,
  report: prog`
const fs = require("fs");
const names = fs.readFileSync(0, "utf8").trim().split(" ");

let running = 0;
let most = 0;
function load(name) {
  most = Math.max(most, ++running);
  return new Promise((yes, no) => {
    setTimeout(() => {
      running--;
      if (name === "stone") no(new Error("cannot load " + name));
      else yes(name.length);
    }, 60 - 10 * name.length);
  });
}

async function main() {
  const results = await Promise.allSettled(names.map(load));
  results.forEach((r, i) => {
    if (r.status === "fulfilled") console.log(names[i], "ok", r.value);
    else console.log(names[i], "failed");
  });
  console.log("at once", most);
}
main();
`,
}
export default solutions
