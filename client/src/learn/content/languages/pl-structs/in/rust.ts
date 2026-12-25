import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'rust',
  animations: {
    'pl-rec-snap': prog`
let name = String::from("Asha"); // @loose

struct Student {
    name: String,
    mark: i32,
}
let mut s =
    Student { name, mark };      // @make
s.mark += 5;                     // @change
println!("{} {}", s.name, s.mark); // @done`,
    'pl-rec-copy': prog`
let s =
    Student { name, mark: 82 };  // @start
let mut t = s;                   // @copy
t.mark = mark;                   // @change
println!("{}", t.mark);          // @read`,
    'pl-rec-scan': prog`
let mut best = &students[0];     // @start
for s in &students[1..] {
    if s.mark > best.mark {      // @look
        best = s;                // @better
    }
}
println!("{}", best.name);       // @done`,
    'pl-enum-light': prog`
let mut light = Light::Red;      // @start
for _ in 0..n {
  light = match light {
    Light::Red => Light::Green,  // @green
    Light::Green => Light::Yellow, // @yellow
    Light::Yellow => Light::Red, // @red
  };
}
println!("{light:?}");           // @done`,
  },
  syntax: {
    record: [
      'struct ',
      ['Student', 'the name of the new type'],
      ' {\n    name: String,\n    ',
      ['mark: i32,', 'a field and its type'],
      '\n}\n\nlet ',
      ['mut', 'its fields may change'],
      ' s = Student { ',
      ['name: String::from("Asha")', 'every field is written with its name'],
      ', mark: 82 };\n',
      ['s.mark', 'the mark inside s'],
      ' += 5;',
    ],
    copies: [
      ['#[derive(Clone)]', 'lets this struct be cloned'],
      '\nstruct Student { name: String, mark: i32 }\n\nlet mut t = ',
      ['s.clone()', 'a second record; s stays usable'],
      ';\n',
      ['t.mark = 95', 'only the clone changes'],
      ';',
    ],
    lists: [
      'let students = ',
      ['vec![', 'a list that holds the records themselves'],
      '\n    ',
      ['Student { name: "Asha", mark: 82 }', 'one record, number 0'],
      ',\n    Student { name: "Ravi", mark: 74 },\n];\nfor s in ',
      ['&students', 'look at each, take none'],
      ' {\n    println!("{}", ',
      ['s.name', 'a field of that record'],
      ');\n}',
    ],
    enums: [
      ['enum', 'a fixed set of choices'],
      ' Light {\n    ',
      ['Red', 'one choice'],
      ',\n    Green,\n    Yellow,\n}\n\nlet light = ',
      ['Light::Red', 'the set, two colons, the choice'],
      ';',
    ],
  },
  bridge: {
    record: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}
let mut s = Student { name, mark: 82 };
s.mark = 87;`,
      rows: {
        define: { code: 'struct Student { … }', look: 'struct' },
        make: { code: 'Student { name, mark: 82 }', look: 'Type { name: value }' },
        read: { code: 's.mark', look: 'dot' },
        change: { code: 's.mark = 87', look: 'dot =', note: 'Only if s was made with `mut`.' },
      },
    },
    copies: {
      code: prog`
let u = s.clone();
println!("{}", u == s);
let t = s;`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'moves', note: 's may not be used afterwards.' },
        copy: { code: 's.clone()', look: 'clone', note: 'Needs `#[derive(Clone)]`.' },
        equal: { code: 'u == s', look: '==', note: 'Needs `#[derive(PartialEq)]`.' },
      },
    },
    lists: {
      code: prog`
let mut students = vec![Student { name: "Asha", mark: 82 }];
students.push(Student { name: "Ravi", mark: 74 });
for s in &students {
    println!("{}", s.name);
}`,
      rows: {
        type: { code: 'Vec<Student>', look: 'Vec' },
        add: { code: 'students.push(…)', look: 'push' },
        each: { code: 'for s in &students', look: 'for in &', means: 'leads to each', note: 'To change them: `&mut students`.' },
      },
    },
    enums: {
      code: prog`
enum Light {
    Red,
    Green,
    Yellow,
}

let light = Light::Red;`,
      rows: {
        define: { code: 'enum Light { Red, … }', look: 'enum' },
        use: { code: 'Light::Red', look: 'Light::Red' },
        under: { code: 'one of the choices, with data if you like', look: 'choice' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let mut asha = Student { name: String::from("Asha"), mark: 82 };
    let ravi = Student { name: String::from("Ravi"), mark: 74 };
    asha.mark += 5;
    println!("{} {}", asha.name, asha.mark);
    println!("{} {}", ravi.name, ravi.mark);
}
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
#[derive(Clone)]
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let s = Student { name: String::from("Asha"), mark: 82 };
    let mut t = s.clone();
    t.mark = 95;
    println!("{} {}", s.name, s.mark);
    println!("{} {}", t.name, t.mark);
}
`,
      out: 'Asha 82\nAsha 95\n',
      ask: { miss: ['', 'That is written into the clone.', 'Nobody wrote a 0.', 'Nothing is added to s.'], q: 's has 82. t is a clone of s, and t.mark becomes 95. Which mark is on the first line, the one of s?', answer: 0, why: 'A clone is a second record with its own mark, so s keeps 82.' },
    },
    lists: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}

fn student(name: &str, mark: i32) -> Student {
    Student { name: name.to_string(), mark }
}

fn main() {
    let students = vec![
        student("Asha", 82),
        student("Ravi", 74),
        student("Meena", 91),
    ];
    for s in &students {
        if s.mark >= 80 {
            println!("{}", s.name);
        }
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
#[derive(Debug)]
enum Light {
    Red,
    Green,
    Yellow,
}

fn after(light: Light) -> Light {
    match light {
        Light::Red => Light::Green,
        Light::Green => Light::Yellow,
        Light::Yellow => Light::Red,
    }
}

fn main() {
    let mut light = Light::Red;
    for _ in 0..4 {
        light = after(light);
    }
    println!("{light:?}");
}
`,
      out: 'Green\n',
      ask: { options: ['Red', 'Yellow', 'Green', 'nothing'] },
    },
  },
  breaks: {
    record: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let s = Student { name: String::from("Asha"), mark: 82 };
    println!("{} {}", s.name, s.marks);
}
`,
      kind: 'compile',
      line: 8,
      shows: 'error[E0609]: no field `marks` on type `Student`',
      match: 'no field',
      why: 'The compiler knows every field. Below the message it also offers the right one, mark.',
      fix: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let s = Student { name: String::from("Asha"), mark: 82 };
    println!("{} {}", s.name, s.mark);
}
`,
      out: 'Asha 82\n',
    },
    copies: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let s = Student { name: String::from("Asha"), mark: 82 };
    let mut t = s;
    t.mark = 95;
    println!("{} {}", s.name, s.mark);
    println!("{} {}", t.name, t.mark);
}
`,
      kind: 'compile',
      line: 8,
      shows: 'error[E0382]: borrow of moved value: `s`',
      match: 'E0382',
      why: 'The record moved to t, so s has nothing left to read. Ask for a clone when you need two.',
      fix: prog`
#[derive(Clone)]
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let s = Student { name: String::from("Asha"), mark: 82 };
    let mut t = s.clone();
    t.mark = 95;
    println!("{} {}", s.name, s.mark);
    println!("{} {}", t.name, t.mark);
}
`,
      out: 'Asha 82\nAsha 95\n',
    },
    lists: {
      code: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let mut students = vec![Student { name: String::from("Asha"), mark: 82 }];
    students.push(Student { name: String::from("Ravi"), mark: 74 });
    for s in &students {
        s.mark += 5;
    }
    for s in &students {
        println!("{} {}", s.name, s.mark);
    }
}
`,
      kind: 'compile',
      line: [9, 10],
      shows: 'error[E0594]: cannot assign to `s.mark`, which is behind a `&` reference',
      match: 'E0594',
      why: 'With & you may only look. Rust refuses the loop that other languages run for nothing.',
      fix: prog`
struct Student {
    name: String,
    mark: i32,
}

fn main() {
    let mut students = vec![Student { name: String::from("Asha"), mark: 82 }];
    students.push(Student { name: String::from("Ravi"), mark: 74 });
    for s in &mut students {
        s.mark += 5;
    }
    for s in &students {
        println!("{} {}", s.name, s.mark);
    }
}
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
enum Light {
    Red,
    Green,
    Yellow,
}

fn say(light: Light) -> &'static str {
    match light {
        Light::Red => "stop",
        Light::Green => "go",
    }
}

fn main() {
    for light in [Light::Red, Light::Green, Light::Yellow] {
        println!("{}", say(light));
    }
}
`,
      kind: 'compile',
      line: [10, 8, 9],
      shows: 'error[E0004]: non-exhaustive patterns: `Light::Yellow` not covered',
      match: 'non-exhaustive patterns',
      why: 'Yellow was forgotten. Rust knows every choice, so it can tell.',
      fix: prog`
enum Light {
    Red,
    Green,
    Yellow,
}

fn say(light: Light) -> &'static str {
    match light {
        Light::Red => "stop",
        Light::Green => "go",
        Light::Yellow => "slow down",
    }
}

fn main() {
    for light in [Light::Red, Light::Green, Light::Yellow] {
        println!("{}", say(light));
    }
}
`,
      out: 'stop\ngo\nslow down\n',
    },
  },
  arrange: {
    good: {
      before: prog`
struct Student {
    name: String,
    mark: i32,
}

fn student(name: &str, mark: i32) -> Student {
    Student { name: name.to_string(), mark }
}

fn main() {`,
      lines: [
        '    let students = [student("Asha", 82), student("Ravi", 74), student("Meena", 80)];',
        '    for s in &students {',
        '        if {{s.mark >= 80|s.mark > 80|mark >= 80}} {',
        '            println!("{}", {{s.name|s.mark|name}});',
      ],
      after: prog`
        }
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      before: 'fn main() {',
      lines: [
        '    struct Size {',
        '        width: i32,',
        '        height: i32,',
        '    }',
        '    let mut b = Size { width: {{4|3}}, height: 3 };',
        '    b.{{width|height}} += 1;',
        '    println!("{} x {}", {{b.width|width|Size.width}}, b.height);',
      ],
      after: '}\n',
      free: [[1, 2]],
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: '`if … { b } else { a }` is a value, so no return is needed.',
      starter: prog`
struct Rect {
    width: i32,
    height: i32,
}

fn bigger(a: Rect, _b: Rect) -> Rect {
    // hand back the one with the larger area (rename _b to b when you use it)
    a
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let a = Rect { width: v[0], height: v[1] };
    let b = Rect { width: v[2], height: v[3] };
    let r = bigger(a, b);
    println!("{} {}", r.width, r.height);
}
`,
    },
    raised: {
      idiom: '`Student { mark: …, ..s.clone() }` fills in the fields you leave out.',
      starter: prog`
#[derive(Clone)]
struct Student {
    name: String,
    mark: i32,
}

fn raised(s: &mut Student) -> Student {
    // this changes the old student; make a new one instead
    s.mark += 5;
    s.clone()
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let mut s = Student { name: words[0].to_string(), mark: words[1].parse().unwrap() };
    let t = raised(&mut s);
    println!("{} {}", s.name, s.mark);
    println!("{} {}", t.name, t.mark);
}
`,
    },
    top: {
      idiom: '`max_by_key` hands back the last best one, so mind the ties.',
      starter: prog`
struct Student {
    name: String,
    mark: i32,
}

fn top(students: &[Student]) -> &Student {
    // find the one with the highest mark
    &students[students.len() - 1]
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut students = Vec::new();
    for line in text.lines().skip(1) {
        let (name, mark) = line.split_once(' ').unwrap();
        students.push(Student { name: name.to_string(), mark: mark.trim().parse().unwrap() });
    }
    let best = top(&students);
    println!("{} {}", best.name, best.mark);
}
`,
    },
    seconds: {
      idiom: '`match` must cover every case, so a new light can’t be forgotten.',
      starter: prog`
enum Light {
    Red,
    Green,
    Yellow,
}

fn seconds(_light: &Light) -> i32 {
    // 30 for Red, 25 for Green, 5 for Yellow (rename _light to light when you use it)
    0
}

fn main() {
    let mut line = String::new();
    std::io::stdin().read_line(&mut line).unwrap();
    let n: usize = line.trim().parse().unwrap();
    let lights = [Light::Red, Light::Green, Light::Yellow];
    let mut total = 0;
    for i in 0..n {
        total += seconds(&lights[i % 3]);
    }
    println!("{total}");
}
`,
    },
  },
  questions: {
    'enm-cover': { answer: 0, miss: ['', 'The compiler does speak up. Every match must cover all choices.', 'No choice is ever changed for you.', 'You may add as many as you like.'], explain: 'Every match must cover all choices. So each forgotten place becomes an error, and you go through them one by one.' },
    'rec-cp-who': { prompt: 's is a record with a String in it. How many records can you use after `let t = s;`?', answer: 2, miss: ['For a second one you have to write `s.clone()`.', 'Two owners of one record are not allowed.', '', 't is the owner now, and it has every field.'], explain: 'The record moved to t. A record marked Copy, with only plain numbers in it, would be copied.' },
    'rec-out': { code: prog`
struct Point { x: i32, y: i32 }

let mut p = Point { x: 1, y: 3 };
p.x += 7;
println!("{}", p.x + p.y);` },
    'rec-cp-out': { code: prog`
// Point has #[derive(Clone)]
let p = Point { x: 1, y: 3 };
let mut q = p.clone();
q.x = 9;
println!("{} {}", p.x, q.x);`, prompt: 'Which number is printed first?', answer: 1, explain: 'q is a clone with fields of its own. The 9 goes into q, and p.x is still 1.' },
    'rec-cp-fn': { miss: ['The caller has no record left to look at.', 'It was moved, not copied.', ''], prompt: 'The function `fn clear(mut s: Student)` sets the mark of s to 0. The caller passes its record and then prints the mark. What happens?', answer: 2, explain: 'The record moved into the function, so the caller may not read it any more. Pass `&mut s` to lend it.' },
  },
}
export default pack
