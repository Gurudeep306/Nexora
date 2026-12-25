import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'rust',
  tasks: {
    fits: {
      starter: prog`
struct Rect {
    width: i32,
    height: i32,
}

fn fits(parcel: &Rect, inside: &Rect) -> bool {
    parcel.width == inside.width // your code here
}

fn main() {
    // This part reads the parcel and the box.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let v: Vec<i32> = text.split_whitespace().map(|word| word.parse().unwrap()).collect();
    let parcel = Rect { width: v[0], height: v[1] };
    let carton = Rect { width: v[2], height: v[3] };

    println!("{}", if fits(&parcel, &carton) { "yes" } else { "no" });
}
`,
      idiom: 'The last line without a semicolon is the answer: here, the condition itself.',
    },
    compass: {
      starter: prog`
enum Direction {
    North,
    East,
    South,
    West,
}

fn turned(d: Direction, step: char) -> Direction {
    if step == 'R' { Direction::East } else { d } // your code here
}

fn main() {
    // This part reads the steps, one letter after the other.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let steps = text.trim_end();

    let mut d = Direction::North;
    for step in steps.chars() {
        d = turned(d, step);
    }
    let name = match d {
        Direction::North => "north",
        Direction::East => "east",
        Direction::South => "south",
        Direction::West => "west",
    };
    println!("{name}");
}
`,
      idiom: '`match` can look at two things at once, as a pair. No numbers, so nothing goes below zero.',
    },
    points: {
      starter: prog`
struct Team {
    name: String,
    points: i32,
    runs: i32,
}

fn main() {
    // This part reads the teams.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut teams: Vec<Team> = Vec::new();
    for line in text.lines().skip(1) {
        let parts: Vec<&str> = line.split(' ').collect();
        teams.push(Team { name: parts[0].to_string(), points: parts[1].parse().unwrap(), runs: parts[2].parse().unwrap() });
    }

    // your code here
    for t in &teams {
        println!("{}", t.name);
    }
}
`,
      idiom: 'Shorter: `b.points.cmp(&a.points).then(b.runs.cmp(&a.runs))`.',
    },
    rooms: {
      starter: prog`
struct Room {
    number: i32,
    beds: i32,
    taken: bool,
}

fn main() {
    // This part reads the rooms.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let mut words = text.split_whitespace();
    let n: i32 = words.next().unwrap().parse().unwrap();
    let mut rooms: Vec<Room> = Vec::new();
    for _ in 0..n {
        let number = words.next().unwrap().parse().unwrap();
        let beds = words.next().unwrap().parse().unwrap();
        rooms.push(Room { number, beds, taken: false });
    }

    // What is left are the groups.
    for word in words {
        let group: i32 = word.parse().unwrap();
        let best: Option<usize> = None; // your code here: the place of the best room
        match best {
            None => println!("none"),
            Some(i) => {
                println!("{}", rooms[i].number);
                // and here
            }
        }
    }
}
`,
      idiom: '`rooms.iter_mut().filter(…).min_by_key(|room| room.beds)` finds the room and lets you change it.',
    },
  },
}
export default pack
