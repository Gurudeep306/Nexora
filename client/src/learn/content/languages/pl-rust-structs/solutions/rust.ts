import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  fits: prog`
struct Sheet {
    w: i32,
    h: i32,
}

impl Sheet {
    fn fits(&self, other: &Sheet) -> bool {
        let flat = self.w <= other.w && self.h <= other.h;
        let turned = self.h <= other.w && self.w <= other.h;
        flat || turned
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let n: Vec<i32> = text
        .split_whitespace()
        .map(|w| w.parse().unwrap())
        .collect();
    let a = Sheet { w: n[0], h: n[1] };
    let b = Sheet { w: n[2], h: n[3] };
    println!("{}", if a.fits(&b) { "yes" } else { "no" });
}
`,
  purse: prog`
struct Purse {
    coins: i32,
}

impl Purse {
    fn take(&mut self, n: i32) -> bool {
        if n > self.coins {
            return false;
        }
        self.coins -= n;
        true
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut purse = Purse { coins: 0 };
    for line in text.lines() {
        let (what, n) = line.split_once(' ').unwrap();
        let n: i32 = n.parse().unwrap();
        if what == "add" {
            purse.coins += n;
        } else if !purse.take(n) {
            println!("no");
        }
    }
    println!("{}", purse.coins);
}
`,
  clock: prog`
mod clock {
    pub struct Clock {
        h: u32,
        m: u32,
    }

    impl Clock {
        pub fn new(h: u32, m: u32) -> Option<Clock> {
            (h < 24 && m < 60).then_some(Clock { h, m })
        }

        pub fn add(&mut self, plus: u32) {
            let all = (self.h * 60 + self.m + plus) % (24 * 60);
            self.h = all / 60;
            self.m = all % 60;
        }

        pub fn show(&self) -> String {
            format!("{:02}:{:02}", self.h, self.m)
        }
    }
}

use clock::Clock;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    for line in text.lines() {
        let n: Vec<u32> = line.split(' ').map(|w| w.parse().unwrap()).collect();
        match Clock::new(n[0], n[1]) {
            Some(mut c) => {
                c.add(n[2]);
                println!("{}", c.show());
            }
            None => println!("bad"),
        }
    }
}
`,
  tags: prog`
struct Tag<'a>(&'a str);

impl<'a> Tag<'a> {
    fn new(name: &'a str) -> Self {
        println!("<{name}>");
        Tag(name)
    }
}

impl Drop for Tag<'_> {
    fn drop(&mut self) {
        println!("</{}>", self.0);
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut open = Vec::new();
    for word in text.split_whitespace() {
        open.push(Tag::new(word));
    }
    while open.pop().is_some() {}
}
`,
}
export default solutions
