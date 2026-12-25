import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Threads. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rust-thr-spawn': prog`
use std::thread;

let v = vec!{=a};          // @make
let t = thread::spawn(
  move || {                // @spawn
    v.iter().sum::<i32>()  // @work
  }
);
// main goes on here
let sum = t.join()         // @join
  .unwrap();               // @after
println!("{sum}");         // @after
`,
    'pl-rust-thr-mutex': prog`
let n = Arc::new(          // @make
  Mutex::new(0));          // @make

// in both, {=s} comes first
{
  let mut g = n.lock()     // @lock
    .unwrap();             // @wait
  *g += 1;                 // @add
}                          // @free

// both threads joined     @after
`,
    'pl-rust-thr-channel': prog`
let (tx, rx) = mpsc::channel(); // @make

thread::spawn(move || {
  for x in {=a} {
    tx.send(x).unwrap();   // @send
  }
});                        // @end

for x in rx {              // @recv
  print!("{x} ");
}                          // @after
`,
    'pl-rust-thr-safe': prog`
// from the library        @start
pub fn spawn<F, T>(f: F) …
where
  F: Send + 'static, …     // @send

// for shared references   @sync
// &T is Send if T is Sync

// worked out by itself    @after
struct Job { name: String }
`,
  },
  syntax: {
    spawn: [
      'let t = ',
      ['thread::spawn(', 'starts a thread, and goes on at once'],
      ['move ||', 'the closure takes what it uses'],
      ' {\n    ',
      ['v.len()', 'what the thread gives back'],
      '\n});\n\nlet n = ',
      ['t.join()', 'wait for the end, and get the result'],
      ['.unwrap()', 'Err, if the thread has panicked'],
      ';',
    ],
    both: [
      'let n = ',
      ['Arc::new(', 'several owners, safe for threads'],
      ['Mutex::new(0)', 'one at a time may go in'],
      ');\nlet m = ',
      ['Arc::clone(&n)', 'one more owner, for the thread'],
      ';\n\nthread::spawn(move || {\n    let mut g = ',
      ['m.lock().unwrap()', 'wait for the key. g is the way in'],
      ';\n    *g += 1;\n',
      ['}', 'g ends here, and the lock is open again'],
      ');',
    ],
    channel: [
      'let ',
      ['(tx, rx)', 'the two ends: transmit and receive'],
      ' = mpsc::channel();\nlet tx2 = ',
      ['tx.clone()', 'one more sender'],
      ';\n\n',
      ['tx.send(x)', 'x moves into the channel'],
      '.unwrap();\n',
      ['rx.recv()', 'waits for the next one'],
      ';\n',
      ['for x in rx', 'until no sender is left'],
      ' { … }',
    ],
    traits: [
      'fn work<T: ',
      ['Send', 'may move to another thread'],
      '>(x: T) { … }\n\nfn read<T: ',
      ['Sync', 'may be read by several at once'],
      '>(x: &T) { … }\n\nstatic N: ',
      ['AtomicI32', 'a number for threads, without a lock'],
      ' = AtomicI32::new(0);\nN.',
      ['fetch_add(1, Ordering::Relaxed)', 'read, add and write in one step'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    scope: {
      code: prog`
use std::thread;

fn main() {
    let v = [1, 2, 3, 4];
    let sum = thread::scope(|s| {
        let a = s.spawn(|| {
            v[..2].iter().sum::<i32>()
        });
        let b = s.spawn(|| {
            v[2..].iter().sum::<i32>()
        });
        a.join().unwrap()
            + b.join().unwrap()
    });
    println!("{sum}");
}
`,
      out: '10\n',
    },
    thousand: {
      code: prog`
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let n = Arc::new(Mutex::new(0));
    let mut all = Vec::new();
    for _ in 0..10 {
        let m = Arc::clone(&n);
        all.push(thread::spawn(move || {
            for _ in 0..100 {
                *m.lock().unwrap() += 1;
            }
        }));
    }
    for t in all {
        t.join().unwrap();
    }
    println!("{}", n.lock().unwrap());
}
`,
      out: '1000\n',
    },
    many: {
      code: prog`
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    for i in 1..=3 {
        let tx = tx.clone();
        thread::spawn(move || {
            tx.send(i).unwrap();
        });
    }
    drop(tx);
    let mut sum = 0;
    for x in rx {
        sum += x;
    }
    println!("{sum}");
}
`,
      out: '6\n',
    },
    atomic: {
      code: prog`
use std::sync::atomic::AtomicI32;
use std::sync::atomic::Ordering::*;
use std::thread;

fn main() {
    let n = AtomicI32::new(0);
    thread::scope(|s| {
        for _ in 0..4 {
            s.spawn(|| {
                for _ in 0..1000 {
                    n.fetch_add(1, Relaxed);
                }
            });
        }
    });
    println!("{}", n.load(Relaxed));
}
`,
      out: '4000\n',
    },
  },
  breaks: {
    borrow: {
      code: prog`
use std::thread;

fn main() {
    let name = String::from("Om");
    let t = thread::spawn(|| {
        println!("hello {name}");
    });
    t.join().unwrap();
}
`,
      line: 5,
      kind: 'compile',
      shows: 'error[E0373]: closure may outlive the current function, but it borrows `name`, which is owned by the current function\n --> main.rs:5:27\n  |\n5 |     let t = thread::spawn(|| {\n  |                           ^^ may outlive borrowed value `name`\n6 |         println!("hello {name}");\n  |                          ---- `name` is borrowed here\n  |\nnote: function requires argument type to outlive `\'static`\n --> main.rs:5:13\n  |\n5 |       let t = thread::spawn(|| {\n  |  _____________^\n6 | |         println!("hello {name}");\n7 | |     });\n  | |______^\nhelp: to force the closure to take ownership of `name` (and any other referenced variables), use the `move` keyword\n  |\n5 |     let t = thread::spawn(move || {\n  |                           ++++',
      match: 'closure may outlive the current function',
      why: 'The closure only borrows name, and a thread could go on after main has let go of it. With move, it owns the text.',
      fix: prog`
use std::thread;

fn main() {
    let name = String::from("Om");
    let t = thread::spawn(move || {
        println!("hello {name}");
    });
    t.join().unwrap();
}
`,
      out: 'hello Om\n',
    },
    loop: {
      code: prog`
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let n = Arc::new(Mutex::new(0));
    let mut all = Vec::new();
    for _ in 0..3 {
        all.push(thread::spawn(move || {
            *n.lock().unwrap() += 1;
        }));
    }
    for t in all {
        t.join().unwrap();
    }
    println!("{}", n.lock().unwrap());
}
`,
      line: [15, 8, 9],
      kind: 'compile',
      shows: 'error[E0382]: the type `Arc` does not implement `Copy`\n  --> main.rs:15:20\n   |\n 5 |     let n = Arc::new(Mutex::new(0));\n   |         - this move could be avoided by cloning the original `Arc`, which is inexpensive\n 6 |     let mut all = Vec::new();\n 7 |     for _ in 0..3 {\n   |     ------------- inside of this loop\n 8 |         all.push(thread::spawn(move || {\n   |                                ------- value moved into closure here, in previous iteration of loop\n...\n15 |     println!("{}", n.lock().unwrap());\n   |                    ^ value borrowed here after move\n   |\n   = note: consider using `Arc::clone`\n   = note: borrow occurs due to deref coercion to `std::sync::Mutex<i32>`\nhelp: consider cloning the value before moving it into the closure\n   |\n 8 ~         let value = n.clone();\n 9 ~         all.push(thread::spawn(move || {\n10 ~             *value.lock().unwrap() += 1;\n   |',
      match: 'value moved into closure here',
      why: 'The first thread takes n along, and nothing is left for the second. Each one needs a clone of the Arc.',
      fix: prog`
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let n = Arc::new(Mutex::new(0));
    let mut all = Vec::new();
    for _ in 0..3 {
        let m = Arc::clone(&n);
        all.push(thread::spawn(move || {
            *m.lock().unwrap() += 1;
        }));
    }
    for t in all {
        t.join().unwrap();
    }
    println!("{}", n.lock().unwrap());
}
`,
      out: '3\n',
    },
    after: {
      code: prog`
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let t = thread::spawn(move || {
        let text = String::from("tea");
        tx.send(text).unwrap();
        println!("sent: {text}");
    });
    t.join().unwrap();
    rx.recv().unwrap();
}
`,
      line: [9, 8],
      kind: 'compile',
      shows: 'error[E0382]: borrow of moved value: `text`\n --> main.rs:9:26\n  |\n7 |         let text = String::from("tea");\n  |             ---- move occurs because `text` has type `String`, which does not implement the `Copy` trait\n8 |         tx.send(text).unwrap();\n  |                 ---- value moved here\n9 |         println!("sent: {text}");\n  |                          ^^^^ value borrowed here after move',
      match: 'borrow of moved value: `text`',
      why: 'send has moved the text away. The receiver may be changing it by now. Send a clone, or print first.',
      fix: prog`
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel();
    let t = thread::spawn(move || {
        let text = String::from("tea");
        tx.send(text.clone()).unwrap();
        println!("sent: {text}");
    });
    t.join().unwrap();
    rx.recv().unwrap();
}
`,
      out: 'sent: tea\n',
    },
    rc: {
      code: prog`
use std::rc::Rc;
use std::thread;

fn main() {
    let a = Rc::new(String::from("Goa"));
    let b = Rc::clone(&a);
    let t = thread::spawn(move || {
        println!("{b}");
    });
    t.join().unwrap();
    drop(a);
}
`,
      line: [7, 5, 6],
      kind: 'compile',
      shows: 'error[E0277]: `Rc<String>` cannot be sent between threads safely\n --> main.rs:7:27\n  |\n7 |       let t = thread::spawn(move || {\n  |               ------------- ^------\n  |               |             |\n  |  _____________|_____________within this `{closure@main.rs:7:27: 7:34}`\n  | |             |\n  | |             required by a bound introduced by this call\n8 | |         println!("{b}");\n9 | |     });\n  | |_____^ `Rc<String>` cannot be sent between threads safely\n  |\n  = help: within `{closure@main.rs:7:27: 7:34}`, the trait `Send` is not implemented for `Rc<String>`\nnote: required because it\'s used within this closure\n --> main.rs:7:27\n  |\n7 |     let t = thread::spawn(move || {\n  |                           ^^^^^^^',
      match: 'cannot be sent between threads safely',
      why: 'Both threads could change the count of an Rc at the same moment. Arc has a count that is made for that.',
      fix: prog`
use std::sync::Arc;
use std::thread;

fn main() {
    let a = Arc::new(String::from("Goa"));
    let b = Arc::clone(&a);
    let t = thread::spawn(move || {
        println!("{b}");
    });
    t.join().unwrap();
    drop(a);
}
`,
      out: 'Goa\n',
    },
  },
  arrange: {
    count: {
      before: 'use std::sync::{Arc, Mutex};\nuse std::thread;\n\nfn main() {\n    let n = Arc::new(Mutex::new(0));\n    let mut all = Vec::new();',
      lines: ['    for _ in 0..5 {', '        let m = {{Arc::clone(&n)|n}};', '        all.push(thread::spawn(move || *m.{{lock|get}}().unwrap() += 1));', '    }', '    for t in all {', '        t.join().unwrap();'],
      after: '    }\n    println!("{}", n.lock().unwrap());\n}',
      out: '5\n',
    },
    three: {
      before: 'use std::sync::mpsc;\nuse std::thread;\n\nfn main() {',
      lines: ['    let (tx, rx) = mpsc::channel();', '    thread::spawn(move || {', '        for i in 1..{{4|3}} {', '            tx.send(i).unwrap();', '        }', '    });', '    for x in {{rx|tx}} {', '        print!("{x} ");'],
      after: '    }\n    println!();\n}',
      out: '1 2 3 \n',
    },
  },
  makes: {
    halves: {
      starter: prog`
use std::thread;

fn halves(v: &[i32]) -> (i32, i32) {
    let (a, b) = v.split_at(v.len() / 2);
    thread::scope(|s| {
        let x = s.spawn(|| a.iter().sum());
        // your code here
        (x.join().unwrap(), b.len() as i32 * 100)
    })
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|x| x.parse().unwrap())
        .collect();
    let (x, y) = halves(&v);
    println!("{x} {y} {}", x + y);
}
`,
      idiom: 'With the rayon crate, it is `v.par_iter().sum::<i32>()`, cut to fit the machine.',
    },
    word: {
      starter: prog`
fn count(text: &str, word: &str) -> usize {
    text.split_whitespace().filter(|w| *w == word).count()
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut lines = input.lines().map(str::to_string);
    let word = lines.next().unwrap();
    // your code here: a total that threads can share
    let mut total = 0;
    for text in lines {
        // and here: a thread for each text
        let n = count(&text, &word);
        total = n.max(total);
    }
    println!("{total}");
}
`,
      idiom: 'Simpler still: let each thread give back its n, and add them up after join. Then no Mutex is needed.',
    },
    order: {
      starter: prog`
use std::sync::mpsc;

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text
        .split_whitespace()
        .map(|x| x.parse().unwrap())
        .collect();
    let mut out = vec![0; v.len()];
    let (tx, rx) = mpsc::channel();
    for (i, x) in v.into_iter().enumerate() {
        // your code here: a thread that sends
        tx.send((i, -x)).unwrap();
    }
    // and here: wait for all of them
    for (i, y) in rx.try_iter() {
        out[i] = y;
    }
    let out: Vec<String> = out.iter().map(|y| y.to_string()).collect();
    println!("{}", out.join(" "));
}
`,
      idiom: 'If you keep the handles in a Vec and join them in order, the results are in order by themselves.',
    },
    helpers: {
      starter: prog`
use std::cell::RefCell;
use std::rc::Rc;
use std::thread::{self, ThreadId};

struct Tally {
    sum: i32,
    helpers: i32,
}

fn add(t: &mut Tally, n: i32, main: ThreadId) {
    t.sum += n;
    if thread::current().id() != main {
        t.helpers += 1;
    }
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let main = thread::current().id();
    let tally = Rc::new(RefCell::new(Tally { sum: 0, helpers: 0 }));
    for n in text.split_whitespace() {
        let n: i32 = n.parse().unwrap();
        let t = Rc::clone(&tally);
        let job = move || add(&mut t.borrow_mut(), n, main);
        // your code here: the job in a thread of its own
        job();
    }
    let t = tally.borrow();
    println!("{} {}", t.sum, t.helpers);
}
`,
      idiom: 'For two plain numbers, two `AtomicI32` in one `Arc` would do as well, without a lock.',
    },
  },
}
export default pack
