import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { IO, main, read, readTwo } from '../in/rust'

const solutions: PackSolutions = {
  'every-start': main(
    readTwo +
      prog`
    let mut found = false;
    for i in 0..text.len() {
        if text[i..].starts_with(w) {
            println!("{i}");
            found = true;
        }
    }
    if !found {
        println!("none");
    }
`,
    IO,
  ),
  'after-at': main(
    read +
      prog`
    match s.find('@') {
        Some(at) => println!("{}", &s[at + 1..]),
        None => println!("none"),
    }
`,
    IO,
  ),
  'sum-fields': main(
    read +
      prog`
    let mut total = 0;
    for field in s.split(',') {
        if !field.is_empty() {
            total += field.parse::<i32>().unwrap();
        }
    }
    println!("{total}");
`,
    IO,
  ),
  squeeze: main(
    read +
      prog`
    let mut out = String::new();
    for c in s.chars() {
        if !out.ends_with(c) {
            out.push(c);
        }
    }
    println!("{out}");
`,
    IO,
  ),
  double: main(
    read +
      prog`
    match s.parse::<i32>() {
        Ok(n) => println!("{}", n * 2),
        Err(_) => println!("bad"),
    }
`,
    IO,
  ),
}
export default solutions
