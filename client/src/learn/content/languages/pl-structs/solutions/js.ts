import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
const lines = require("fs").readFileSync(0, "utf8").split("\n");

function bigger(a, b) {
  return b.width * b.height > a.width * a.height ? b : a;
}

function read(line) {
  const [width, height] = line.split(" ").map(Number);
  return { width, height };
}

const r = bigger(read(lines[0]), read(lines[1]));
console.log(r.width, r.height);
`,
  raised: prog`
const [name, mark] = require("fs").readFileSync(0, "utf8").trim().split(" ");

function raised(s) {
  return { ...s, mark: Math.min(s.mark + 5, 100) };
}

const s = { name, mark: Number(mark) };
const t = raised(s);
console.log(s.name, s.mark);
console.log(t.name, t.mark);
`,
  top: prog`
const [count, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

function top(students) {
  let best = students[0];
  for (const s of students) {
    if (s.mark > best.mark) best = s;
  }
  return best;
}

const students = lines.slice(0, Number(count)).map((line) => {
  const [name, mark] = line.split(" ");
  return { name, mark: Number(mark) };
});
const best = top(students);
console.log(best.name, best.mark);
`,
  seconds: prog`
const n = Number(require("fs").readFileSync(0, "utf8"));
const Light = Object.freeze({ RED: "red", GREEN: "green", YELLOW: "yellow" });

function seconds(light) {
  switch (light) {
    case Light.RED: return 30;
    case Light.GREEN: return 25;
    default: return 5;
  }
}

const lights = Object.values(Light);
let total = 0;
for (let i = 0; i < n; i++) total += seconds(lights[i % 3]);
console.log(total);
`,
}
export default solutions
