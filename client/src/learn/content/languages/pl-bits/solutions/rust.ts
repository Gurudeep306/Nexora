import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  lamps: prog`
fn main() {
    let lamps = 0b100101;
    println!("{}", lamps);
}
`,
  changed: prog`
fn main() {
    let before = 29;
    let after = 23;
    println!("{}", before ^ after);
}
`,
  power: prog`
fn main() {
    println!("{}", 1 << 10);
}
`,
  'switch-off': prog`
fn main() {
    let lights = 13;
    println!("{}", lights & !8);
}
`,
  pack: prog`
fn main() {
    let r = 255;
    let g = 136;
    let b = 0;
    println!("{}", (r << 16) | (g << 8) | b);
}
`,
}
export default solutions
