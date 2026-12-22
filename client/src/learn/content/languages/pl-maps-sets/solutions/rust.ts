import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, MAP, READ, SET, TREE } from '../in/rust'

const solutions: PackSolutions = {
  'phone-book': main(
    READ +
      prog`
    let mut words = text.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let mut book = HashMap::new();
    for _ in 0..n {
        let name = words.next().unwrap();
        let number = words.next().unwrap();
        book.insert(name, number);
    }
    let name = words.next().unwrap();
    println!("{}", book.get(name).unwrap_or(&"none"));
`,
    MAP,
  ),
  'no-repeats': main(
    READ +
      prog`
    let mut seen = HashSet::new();
    for x in text.split_whitespace() {
        if seen.insert(x) {      // true if it was new
            println!("{x}");
        }
    }
`,
    SET,
  ),
  anagram: main(
    READ +
      prog`
    let words: Vec<&str> = text.split_whitespace().collect();
    let mut count = HashMap::new();
    for c in words[0].chars() {
        *count.entry(c).or_insert(0) += 1;
    }
    for c in words[1].chars() {
        *count.entry(c).or_insert(0) -= 1;
    }
    let same = count.values().all(|&n| n == 0);
    println!("{}", if same { "yes" } else { "no" });
`,
    MAP,
  ),
  'word-count': main(
    READ +
      prog`
    let mut count = BTreeMap::new();
    for w in text.split_whitespace() {
        *count.entry(w).or_insert(0) += 1;
    }
    for (w, n) in &count {
        println!("{w} {n}");
    }
`,
    TREE,
  ),
  walk: main(
    READ +
      prog`
    let (mut x, mut y) = (0, 0);
    let mut seen = HashSet::from([(0, 0)]);
    for m in text.trim().chars() {
        match m {
            'L' => x -= 1,
            'R' => x += 1,
            'U' => y += 1,
            _ => y -= 1,
        }
        seen.insert((x, y));
    }
    println!("{}", seen.len());
`,
    SET,
  ),
}
export default solutions
