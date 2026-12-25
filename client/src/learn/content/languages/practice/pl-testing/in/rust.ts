import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    'catch-them': {
      starter: prog`
fn price(version: i32, age: i32) -> i32 {
    let low = match version {
        2 => age <= 12 || age >= 60,
        3 => age < 12 || age > 60,
        4 => age < 11 || age >= 60,
        5 => age < 12 || age >= 59,
        _ => age < 12 || age >= 60,
    };
    if low { 10 } else { 20 }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let version = v[0];

    // each test: an age, and the price it should be
    let tests = [
        (5, 10), (30, 20), (75, 10),
        // your tests here
    ];

    let mut caught = false;
    for (age, want) in tests {
        if price(version, age) != want {
            caught = true;
        }
    }
    println!("{}", if caught { "caught" } else { "all tests pass" });
}
`,
      idiom: 'A list like this is a table of tests. A new case costs one line, and no new code.',
    },
    close: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let numbers: Vec<f64> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    for pair in numbers.chunks(2) {
        let (want, got) = (pair[0], pair[1]);
        println!("{want} {got}"); // your code here
    }
}
`,
      idiom: '`(want - got).abs()` gives the distance.',
    },
    'should-fail': {
      starter: prog`
fn share(sweets: i32, children: i32) -> Result<i32, String> {
    if children == 0 {
        return Err("no children".to_string());
    }
    Ok(sweets / children)
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let parts: Vec<&str> = line.split(' ').collect();
        let sweets: i32 = parts[0].parse().unwrap();
        let children: i32 = parts[1].parse().unwrap();
        let want = parts[2];
        println!("{:?}, wanted {want}", share(sweets, children)); // your code here
    }
}
`,
      idiom: 'In a real test: `assert!(share(5, 0).is_err())`. For a function that panics there is `#[should_panic]`.',
    },
    culprit: {
      starter: prog`
fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let (n, secret) = (v[0], v[1]);

    // This part plays the test. The culprit is secret: use only works().
    let mut asked = 0;
    let mut works = |i: i32| {
        asked += 1;
        i < secret
    };

    let culprit = if works(1) { n } else { 1 }; // your code here

    if asked > 10 {
        println!("too many tests");
    } else {
        println!("{culprit}");
    }
}
`,
      idiom: 'Git does this for you: `git bisect` takes you to the middle again and again, until one change is left.',
    },
  },
}
export default pack
