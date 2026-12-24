import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  'two-ways': {
    same: swap(s['two-ways'], ['n * n', 'n * 2']),
    plain: swap(s['two-ways'], ['f(x)', 'x']),
  },
  'two-counters': {
    shared: swap(s['two-counters'], ['two()', 'one()'], ['let mut two = make_counter();\n', '']),
    fresh: prog`
fn make_counter() -> impl FnMut() -> i32 {
    let mut last = 0;
    move || {
        last += 1;
        last
    }
}

fn main() {
    // This part reads people.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let people: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();

    for _ in &people {
        let mut draw = make_counter();
        println!("{}", draw());
    }
}
`,
  },
  'first-above': {
    last: prog`
fn find_first(xs: &[i32], test: impl Fn(i32) -> bool) {
    let mut found = None;
    for &x in xs {
        if test(x) {
            found = Some(x);
        }
    }
    match found {
        Some(x) => println!("{}", x),
        None => println!("none"),
    }
}

fn main() {
    // This part reads limit and xs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let limit: i32 = parts.next().unwrap().parse().unwrap();
    let xs: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    find_first(&xs, |x| x > limit);
}
`,
    equal: swap(s['first-above'], ['x > limit', 'x >= limit']),
  },
  recipe: {
    fresh: swap(s.recipe, ['x = f(x);', 'result = f(x);'], ['Vec::new();', 'Vec::new();\n    let mut result = x;'], ['println!("{}", x)', 'println!("{}", result)']),
    backwards: swap(s.recipe, ['in &recipe', 'in recipe.iter().rev()']),
  },
}
export default slips
