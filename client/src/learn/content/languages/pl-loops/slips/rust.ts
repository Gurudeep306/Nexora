import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* The known mistakes of each make, one program each. Only the checker reads this file. */
const slips: PackSlips = {
  doubling: {
    'one-more': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let goal: i32 = line.trim().parse().unwrap();

    let mut money = 1;
    let mut days = 0;
    while money <= goal {
        money *= 2;
        days += 1;
    }
    println!("{}", days);
}
`,
    'prints-money': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let goal: i32 = line.trim().parse().unwrap();

    let mut money = 1;
    let mut days = 0;
    while money < goal {
        money *= 2;
        days += 1;
    }
    println!("{}", money);
}
`,
    'no-update': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let goal: i32 = line.trim().parse().unwrap();

    let money = 1;
    let mut days = 0;
    while money < goal {
        days += 1;
    }
    println!("{}", days);
}
`,
  },
  table: {
    'stops-early': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();

    for i in 1..=4 {
        println!("{}", n * i);
    }
}
`,
    'from-zero': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();

    for i in 0..=4 {
        println!("{}", n * i);
    }
}
`,
    'six-lines': prog`
use std::io;

fn main() {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    let n: i32 = line.trim().parse().unwrap();

    for i in 0..=5 {
        println!("{}", n * i);
    }
}
`,
  },
  above: {
    'with-30': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let temps: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    for t in temps {
        if t >= 30 {
            println!("{}", t);
        }
    }
}
`,
    'first-only': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let temps: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    for t in temps {
        if t > 30 {
            println!("{}", t);
            break;
        }
    }
}
`,
    positions: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let temps: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    for (i, &t) in temps.iter().enumerate() {
        if t > 30 {
            println!("{}", i);
        }
    }
}
`,
  },
  'first-negative': {
    value: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut at = 0;
    for x in xs {
        if x < 0 {
            at = x;
            break;
        }
    }
    if at != 0 {
        println!("{}", at);
    } else {
        println!("none");
    }
}
`,
    last: prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut at = -1;
    for (i, &x) in xs.iter().enumerate() {
        if x < 0 {
            at = i as i32;
        }
    }
    if at >= 0 {
        println!("{}", at);
    } else {
        println!("none");
    }
}
`,
    'from-one': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut at = -1;
    for (i, &x) in xs.iter().enumerate() {
        if x < 0 {
            at = i as i32 + 1;
            break;
        }
    }
    if at >= 0 {
        println!("{}", at);
    } else {
        println!("none");
    }
}
`,
    'none-each': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    for (i, &x) in xs.iter().enumerate() {
        if x < 0 {
            println!("{}", i);
            break;
        } else {
            println!("none");
        }
    }
}
`,
    'none-after': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let xs: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    for (i, &x) in xs.iter().enumerate() {
        if x < 0 {
            println!("{}", i);
            break;
        }
    }
    println!("none");
}
`,
  },
  streak: {
    'all-days': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let days: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut now = 0;
    for d in days {
        if d == 1 {
            now += 1;
        }
    }
    println!("{}", now);
}
`,
    'last-one': prog`
use std::io::{self, Read};

fn main() {
    let mut text = String::new();
    io::stdin().read_to_string(&mut text).unwrap();
    let days: Vec<i32> = text.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut now = 0;
    for d in days {
        if d == 1 {
            now += 1;
        } else {
            now = 0;
        }
    }
    println!("{}", now);
}
`,
  },
}
export default slips
