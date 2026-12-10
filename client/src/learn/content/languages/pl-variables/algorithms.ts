import { trace } from '../../../engine/tracer'
import type { Algorithm } from '../../../engine/types'
import { rint } from '../../../algorithms/util'

/*
 * Variables, values and types — what the machine does when a program stores,
 * reads, copies and swaps values. Each animation runs the real steps on the
 * learner's numbers.
 */

const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.trunc(v) : d)

/* ───────────── A variable is a named box (C, C++, Java, Go, Rust) ───────────── */

export const varBoxes: Algorithm = {
  id: 'pl-var-boxes',
  title: 'A variable is a named box in memory',
  blurb: 'Each declaration takes a box at an address; assignment writes a value into a box; copying puts the same value in a second box.',
  legend: { new: 'box just made', active: 'box being read', write: 'value just written', found: 'still holds its own value' },
  inputs: [{ name: 'age', label: 'Starting age', type: 'number', default: '19', min: 0, max: 120 }],
  random: () => ({ age: String(rint(10, 60)) }),
  code: {
    pseudo: `
age ← 19                 // @declare
year ← 2                 // @declare2
age ← age + 1            // @read,write
copy ← age               // @copy
age ← 30                 // @overwrite
print age, copy          // @print`,
    c: `
int age = 19;            // @declare
int year = 2;            // @declare2
age = age + 1;           // @read,write
int copy = age;          // @copy
age = 30;                // @overwrite
printf("%d %d\\n", age, copy);   // @print`,
    cpp: `
int age = 19;            // @declare
int year = 2;            // @declare2
age = age + 1;           // @read,write
int copy = age;          // @copy
age = 30;                // @overwrite
std::cout << age << " " << copy << "\\n";   // @print`,
    java: `
int age = 19;            // @declare
int year = 2;            // @declare2
age = age + 1;           // @read,write
int copy = age;          // @copy
age = 30;                // @overwrite
System.out.println(age + " " + copy);   // @print`,
  },
  run: (inp) => {
    const start = num(inp.age, 19)
    return trace((t) => {
      const mem = t.array('mem', [], { label: 'Memory (4 bytes per int)', capacity: 4, address: { base: 1000, size: 4 } })
      mem.set(0, start)
      mem.ptr('age', 0).role(0, 'new')
      t.step('declare', `int age = ${start}: the program takes a 4-byte box at address 1000, names it age and writes ${start} into it.`)
      mem.clear()
      mem.set(1, 2)
      mem.ptr('year', 1).role(1, 'new')
      t.step('declare2', 'int year = 2: a second box, at the next free address 1004. Each variable has its own box.')
      mem.clear().role(0, 'active')
      t.step('read', `age + 1: to work this out the machine first reads the box named age. It holds ${start}, so the right side is ${start} + 1 = ${start + 1}.`)
      mem.clear()
      mem.set(0, start + 1)
      mem.role(0, 'write')
      t.step('write', `age = ${start + 1}: = means "store". The new value replaces the old one in the same box; ${start} is gone.`)
      mem.clear()
      mem.set(2, start + 1)
      mem.ptr('copy', 2).role(0, 'active').role(2, 'new')
      t.step('copy', `int copy = age: a third box is made and the value ${start + 1} is copied into it. Now two boxes hold ${start + 1}, but they are separate boxes.`)
      mem.clear()
      mem.set(0, 30)
      mem.role(0, 'write').role(2, 'found')
      t.step('overwrite', `age = 30 writes only into age's box. copy still holds ${start + 1}: changing one box never changes another.`)
      mem.clear()
      t.print(`30 ${start + 1}`)
      t.step('print', `Prints 30 and ${start + 1}. Assignment copies a value at that moment; it does not link the two names.`)
    })
  },
}

/* ───────────── In Python a variable is a name on an object ───────────── */

export const varNames: Algorithm = {
  id: 'pl-var-names',
  title: 'In Python a variable is a name tag on an object',
  blurb: 'Assignment ties a name to an object. Two names can share one object; a new value means a new object, and only that name moves.',
  legend: { new: 'object just made', active: 'object being read', found: 'still tied to copy' },
  inputs: [{ name: 'age', label: 'Starting age', type: 'number', default: '19', min: 0, max: 120 }],
  random: () => ({ age: String(rint(10, 60)) }),
  code: {
    pseudo: `
age ← 19            // @bind
copy ← age          // @share
age ← age + 1       // @read,rebind
print age, copy     // @print`,
    python: `
age = 19            # @bind
copy = age          # @share
age = age + 1       # @read,rebind
print(age, copy)    # @print`,
  },
  run: (inp) => {
    const start = num(inp.age, 19)
    return trace((t) => {
      const objs = t.array('objs', [], { label: 'Objects in memory', capacity: 3 })
      objs.push(start)
      objs.ptr('age', 0).role(0, 'new')
      t.step('bind', `age = ${start}: Python makes an int object holding ${start} and ties the name age to it. The name has no box of its own.`)
      objs.clear()
      objs.ptr('copy', 0).role(0, 'active')
      t.step('share', `copy = age: no new object. copy is tied to the very same object as age; both names point at one ${start}.`)
      objs.clear().role(0, 'active')
      t.step('read', `age + 1 reads the object age is tied to (${start}) and works out ${start + 1}.`)
      objs.clear()
      objs.push(start + 1)
      objs.ptr('age', 1).role(1, 'new').role(0, 'found')
      t.step('rebind', `An int object can never change, so Python makes a new object ${start + 1} and moves only the name age to it. copy stays on ${start}.`)
      objs.clear()
      t.print(`${start + 1} ${start}`)
      t.step('print', `Prints ${start + 1} ${start}. The result matches the boxes picture, but for a different reason: names move, objects of numbers never change.`)
    })
  },
}

/* ───────────── Swapping two variables ───────────── */

export const varSwap: Algorithm = {
  id: 'pl-var-swap',
  title: 'Swapping two variables',
  blurb: 'Two boxes, one value each: to swap them you need somewhere to keep one value while the other is moved. Try the way without a temporary box too.',
  legend: { active: 'box being read', write: 'value just written', removed: 'value lost', found: 'swapped' },
  inputs: [
    { name: 'a', label: 'a', type: 'number', default: '5', min: -99, max: 99 },
    { name: 'b', label: 'b', type: 'number', default: '9', min: -99, max: 99 },
    { name: 'way', label: 'Way (temp / no-temp)', type: 'string', default: 'temp' },
  ],
  random: () => ({ a: String(rint(1, 20)), b: String(rint(21, 40)), way: Math.random() < 0.5 ? 'temp' : 'no-temp' }),
  code: {
    pseudo: `
temp ← a        // @save
a ← b           // @move
b ← temp        // @restore
print a, b      // @print
// without temp: a ← b    @lose
// without temp: b ← a    @lose2`,
    c: `
int temp = a;   // @save
a = b;          // @move
b = temp;       // @restore
printf("%d %d\\n", a, b);   // @print
// without temp: a = b;   @lose
// without temp: b = a;   @lose2`,
    cpp: `
int temp = a;   // @save
a = b;          // @move
b = temp;       // @restore
std::cout << a << " " << b << "\\n";   // @print
// without temp: a = b;   @lose
// without temp: b = a;   @lose2`,
    java: `
int temp = a;   // @save
a = b;          // @move
b = temp;       // @restore
System.out.println(a + " " + b);   // @print
// without temp: a = b;   @lose
// without temp: b = a;   @lose2`,
    python: `
temp = a        # @save
a = b           # @move
b = temp        # @restore
print(a, b)     # @print
# without temp: a = b   @lose
# without temp: b = a   @lose2`,
    js: `
let temp = a;   // @save
a = b;          // @move
b = temp;       // @restore
console.log(a, b);   // @print
// without temp: a = b;   @lose
// without temp: b = a;   @lose2`,
  },
  run: (inp) => {
    const A = num(inp.a, 5)
    const B = num(inp.b, 9)
    const withTemp = String(inp.way ?? 'temp').trim().toLowerCase() !== 'no-temp'
    return trace((t) => {
      const mem = t.array('mem', [A, B], { label: 'Memory', address: { base: 2000, size: 4 } })
      mem.ptr('a', 0).ptr('b', 1)
      if (withTemp) {
        mem.push(A)
        mem.ptr('temp', 2).role(0, 'active').role(2, 'write')
        t.step('save', `temp = a: before a is overwritten, its value ${A} is copied into a third box, temp.`)
        mem.clear()
        mem.set(0, B)
        mem.role(1, 'active').role(0, 'write')
        t.step('move', `a = b: a now holds ${B}. Its old value ${A} is gone from a, but temp still keeps it.`)
        mem.clear()
        mem.set(1, A)
        mem.role(2, 'active').role(1, 'write')
        t.step('restore', `b = temp: b gets the saved ${A}. The two values have changed places.`)
        mem.clear().role(0, 'found').role(1, 'found')
        t.print(`${B} ${A}`)
        t.step('print', `Prints ${B} ${A}. Three assignments and one extra box.`)
      } else {
        mem.set(0, B)
        mem.role(1, 'active').role(0, 'write')
        t.step('lose', `Without temp, a = b first: a now holds ${B}, and ${A} has been overwritten. Nothing remembers it.`)
        mem.clear()
        mem.set(1, B)
        mem.role(0, 'active').role(1, 'removed')
        t.step('lose2', `b = a copies a's new value, ${B}, back into b. Both boxes now hold ${B}.`)
        mem.clear()
        t.print(`${B} ${B}`)
        t.step('print', `Prints ${B} ${B}: the value ${A} was lost at the first step. That is why the swap needs a temporary box (or a language feature that does it for you).`)
      }
    })
  },
}

export const algorithms: Algorithm[] = [varBoxes, varNames, varSwap]
