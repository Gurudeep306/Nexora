import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  clock: {
    over: swap(s.clock, ['(hour + passed) % 24', 'hour + passed']),
    minus: swap(s.clock, ['(hour + passed) % 24', 'hour + passed - 24']),
  },
  sale: {
    off: swap(s.sale, ['(100.0 - percent)', 'percent']),
    rupees: swap(s.sale, ['price * (100.0 - percent) / 100.0', 'price - percent']),
  },
  speed: {
    hundred: swap(s.speed, ['60.0', '100.0']),
    whole: swap(s.speed, ['hours as f64 + minutes as f64 / 60.0', '(hours + minutes / 60) as f64']),
  },
  'night-train': {
    apart: prog`
fn main() {
    // This part reads h1, m1, h2 and m2.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut parts = text.split_whitespace();
    let h1: i32 = parts.next().unwrap().parse().unwrap();
    let m1: i32 = parts.next().unwrap().parse().unwrap();
    let h2: i32 = parts.next().unwrap().parse().unwrap();
    let m2: i32 = parts.next().unwrap().parse().unwrap();

    println!("{} {}", h2 - h1, m2 - m1);
}
`,
    'day-more': swap(s['night-train'], ['(end - start).rem_euclid(1440)', 'end - start + 1440']),
  },
}
export default slips
