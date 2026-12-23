import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'js',
  starter: prog`
const [count, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

for (const line of lines.slice(0, Number(count))) {
  const [name, kilos] = line.split(" ");
}

console.log("Total: 0 kg");
console.log("Parcels:");
`,
  idioms: {
    load: '`{ name, kilos: Number(kilos) }`: a field with the same name as a variable is written once.',
    heaviest: '`reduce` can do it too. The loop is easier to read.',
    scans: '`Object.freeze` keeps the three states from being changed by accident.',
    tomorrow: '`{ ...p, status: Status.WAITING }` copies all fields, then sets one of them.',
    rises: '`days.map((d, i) => (i === 0 ? 0 : d - days[i - 1]))` builds the new list in one line.',
    credit: 'A `Map` from name to amount is shorter here, and it keeps the order too.',
  },
  tasks: {
    rises: { starter: prog`
const days = require("fs").readFileSync(0, "utf8").trim().split(" ").map(Number);

console.log(...days);
` },
    credit: { starter: prog`
const [, ...lines] = require("fs").readFileSync(0, "utf8").trim().split("\n");

for (const line of lines) {
  const [name, amount] = line.split(" ");
  console.log(name, Number(amount));
}
` },
  },
  questions: {
    names: { code: 'const a = [{=p}, {=q}];\nconst b = a;\nconst c = [...a];\nb[1] = {=k};\nc[0] = 50;\nconsole.log(a[0] + a[1]);' },
    turn: { top: 'function turn(r) {\n  return { w: r.h, h: r.w };\n}', code: 'const r = { w: {=w}, h: {=h} };\nconsole.log(turn(r).w, r.w);' },
    order: { top: 'function count(n) {\n  if (n === 0) return;\n  count(n - 1);\n  console.log(n);\n}', code: 'count({=n});' },
    bigger: { top: 'function bigger(a, b) {\n  if (b.w * b.h > a.w * a.w) return b;\n  return a;\n}', code: 'const r = bigger({ w: {=aw}, h: {=ah} }, { w: {=bw}, h: {=bh} });\nconsole.log(r.w, r.h);', line: 2, fix: '  if (b.w * b.h > a.w * a.h) return b;', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'const kept = [];\nfor (let i = 1; i <= {=n}; i++) {\n  kept.push(i);\n  if (kept.length > {=k}) kept.shift();\n}\nconsole.log(...kept);' },
    light: { top: 'const Light = { RED: "red", GREEN: "green", YELLOW: "yellow" };\n\nfunction seconds(light) {\n  switch (light) {\n    case Light.RED: return {=r};\n    case Light.GREEN: return {=g};\n    default: return {=y};\n  }\n}', code: 'let total = 0;\nfor (const light of [Light.RED, Light.YELLOW, Light.RED]) total += seconds(light);\nconsole.log(total);' },
    untouched: { code: 'const a = [{=p}, 1];\nconst b = a;\nb[0] = 99;\nconsole.log(a[0]);', line: 2, fix: 'const b = [...a];', why: '`b = a` gives the same list a second name. A copy needs `[...a]`.' },
    good: { code: 'const students = [\n  { name: "Asha", mark: 80 },\n  { name: "Ravi", mark: 74 },\n  { name: "Meena", mark: 91 },\n];\nfor (const s of students) {\n  if (s.mark > {=m}) console.log(s.name);\n}' },
    blocks: { top: 'function make(n) {\n  return [n, n];\n}', code: 'const s = make({=a});\nconst t = make({=a});\ns[0] = {=k};\nconsole.log(s[0] + t[0]);' },
    again: { code: 'const s = { name: "Asha", mark: {=m} };\nconst t = s;\nt.mark = {=k};\nconsole.log(s.mark);' },
  },
}
export default pack
