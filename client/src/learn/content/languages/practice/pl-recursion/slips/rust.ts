import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

/** Each note that fits is taken, in the order they come. */
const rush = prog`
fn can_pay(notes: &[i32], i: usize, price: i32) -> bool {
    if price == 0 {
        return true;
    }
    if i == notes.len() {
        return false;
    }
    if notes[i] <= price {
        return can_pay(notes, i + 1, price - notes[i]);
    }
    can_pay(notes, i + 1, price)
}

fn main() {
    // This part reads price and notes.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let price: i32 = parts.next().unwrap().parse().unwrap();
    let notes: Vec<i32> = parts.map(|word| word.parse().unwrap()).collect();

    let paid = can_pay(&notes, 0, price);
    println!("{}", if paid { "yes" } else { "no" });
}
`

const slips: PackSlips = {
  rounds: {
    'one-more': swap(s.rounds, ['        return 0;', '        return 1;']),
    'odd-one': swap(s.rounds, ['    1 + rounds((n + 1) / 2)', '    1 + rounds(n / 2)']),
  },
  brackets: {
    'open-only': swap(s.brackets, ['    draw(n - 1);\n    print!(")");', '    draw(n - 1);']),
    'side-by-side': swap(s.brackets, ['    draw(n - 1);\n    print!(")");', '    print!(")");\n    draw(n - 1);']),
  },
  mirror: {
    'ends-only': swap(s.mirror, [' && same(&word[1..last])', '']),
    turned: swap(s.mirror, ['"yes" } else { "no"', '"no" } else { "yes"']),
  },
  'exact-change': {
    rush,
    enough: swap(s['exact-change'], ['    if price == 0 {\n        return true;\n    }\n    if i == notes.len() || price < 0 {', '    if price <= 0 {\n        return true;\n    }\n    if i == notes.len() {']),
    'small-first': swap(rush, ['    let paid = can_pay(&notes, 0, price);', '    notes.sort();\n    let paid = can_pay(&notes, 0, price);'], ['let notes: ', 'let mut notes: ']),
    neighbours: swap(s['exact-change'], ['    if price == 0 {\n        return true;\n    }\n    if i == notes.len() || price < 0 {\n        return false;\n    }\n    can_pay(notes, i + 1, price - notes[i]) || can_pay(notes, i + 1, price)', '    for from in i..notes.len() {\n        let mut sum = 0;\n        for &note in &notes[from..] {\n            sum += note;\n            if sum == price {\n                return true;\n            }\n        }\n    }\n    false']),
  },
}
export default slips
