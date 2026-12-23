import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
struct Rect {
    width: i32,
    height: i32,
}

fn bigger(a: Rect, b: Rect) -> Rect {
    if b.width * b.height > a.width * a.height { b } else { a }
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
  raised: prog`
#[derive(Clone)]
struct Student {
    name: String,
    mark: i32,
}

fn raised(s: &Student) -> Student {
    let mut t = s.clone();
    t.mark = (s.mark + 5).min(100);
    t
}

fn main() {
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let words: Vec<&str> = text.split_whitespace().collect();
    let s = Student { name: words[0].to_string(), mark: words[1].parse().unwrap() };
    let t = raised(&s);
    println!("{} {}", s.name, s.mark);
    println!("{} {}", t.name, t.mark);
}
`,
  top: prog`
struct Student {
    name: String,
    mark: i32,
}

fn top(students: &[Student]) -> &Student {
    let mut best = &students[0];
    for s in students {
        if s.mark > best.mark {
            best = s;
        }
    }
    best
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
  seconds: prog`
enum Light {
    Red,
    Green,
    Yellow,
}

fn seconds(light: &Light) -> i32 {
    match light {
        Light::Red => 30,
        Light::Green => 25,
        Light::Yellow => 5,
    }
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
}
export default solutions
