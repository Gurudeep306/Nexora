import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'fn main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const load = prog`
struct Parcel {
    name: String,
    kilos: i32,
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = input.split_whitespace();
    let n: usize = words.next().unwrap().parse().unwrap();
    let mut parcels = Vec::new();
    for _ in 0..n {
        let name = words.next().unwrap().to_string();
        let kilos = words.next().unwrap().parse().unwrap();
        parcels.push(Parcel { name, kilos });
    }

    let total: i32 = parcels.iter().map(|p| p.kilos).sum();
    println!("Total: {total} kg");
    print!("Parcels:");
    for p in &parcels {
        print!(" {}", p.name);
    }
    println!();
}
`
const heaviest = more(
  swap(load, [MAIN, `fn heaviest(parcels: &[Parcel]) -> &Parcel {
    let mut best = &parcels[0];
    for p in parcels {
        if p.kilos > best.kilos {
            best = p;
        }
    }
    best
}

${MAIN}`]),
  `
    let top = heaviest(&parcels);
    println!("Heaviest: {}, {} kg", top.name, top.kilos);
`,
)
const scans = more(
  swap(
    heaviest,
    ['struct Parcel {\n', `#[derive(PartialEq)]
enum Status {
    Waiting,
    OnTheWay,
    Delivered,
}

struct Parcel {
`],
    ['    kilos: i32,\n', '    kilos: i32,\n    status: Status,\n'],
    ['Parcel { name, kilos }', 'Parcel { name, kilos, status: Status::Waiting }'],
    [MAIN, `fn scan(p: &mut Parcel) {
    p.status = match p.status {
        Status::Waiting => Status::OnTheWay,
        _ => Status::Delivered,
    };
}

fn count(parcels: &[Parcel], status: Status) -> usize {
    parcels.iter().filter(|p| p.status == status).count()
}

${MAIN}`],
  ),
  `
    for number in words {
        let number: usize = number.parse().unwrap();
        scan(&mut parcels[number - 1]);
    }
    let waiting = count(&parcels, Status::Waiting);
    let on_the_way = count(&parcels, Status::OnTheWay);
    let delivered = count(&parcels, Status::Delivered);
    println!("Waiting {waiting}, on the way {on_the_way}, delivered {delivered}");
`,
)
const tomorrow = more(
  swap(scans, [MAIN, `fn left_over(parcels: &[Parcel]) -> Vec<Parcel> {
    let mut left = Vec::new();
    for p in parcels {
        if p.status != Status::Delivered {
            left.push(Parcel { name: p.name.clone(), kilos: p.kilos, status: Status::Waiting });
        }
    }
    left
}

${MAIN}`]),
  `
    let left = left_over(&parcels);
    print!("Tomorrow:");
    for p in &left {
        print!(" {}", p.name);
    }
    println!();
    println!("Waiting tomorrow {}, today {}", count(&left, Status::Waiting), count(&parcels, Status::Waiting));
`,
)

const solutions: PackSolutions = {
  load,
  heaviest,
  scans,
  tomorrow,
  rises: prog`
fn show(numbers: &[i32]) {
    let words: Vec<String> = numbers.iter().map(|x| x.to_string()).collect();
    println!("{}", words.join(" "));
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let days: Vec<i32> = input.split_whitespace().map(|w| w.parse().unwrap()).collect();

    let mut changes = vec![0];
    for i in 1..days.len() {
        changes.push(days[i] - days[i - 1]);
    }
    show(&days);
    show(&changes);
}
`,
  credit: prog`
struct Person {
    name: String,
    owes: i32,
}

fn main() {
    let input = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut people: Vec<Person> = Vec::new();
    for line in input.lines().skip(1) {
        let mut words = line.split_whitespace();
        let name = words.next().unwrap();
        let amount: i32 = words.next().unwrap().parse().unwrap();
        match people.iter().position(|p| p.name == name) {
            Some(at) => people[at].owes += amount,
            None => people.push(Person { name: name.to_string(), owes: amount }),
        }
    }

    for p in &people {
        if p.owes != 0 {
            println!("{} {}", p.name, p.owes);
        }
    }
}
`,
}
export default solutions
