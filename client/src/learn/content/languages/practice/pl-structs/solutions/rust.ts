import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  fits: prog`
struct Rect {
    width: i32,
    height: i32,
}

fn fits(parcel: &Rect, inside: &Rect) -> bool {
    let straight = parcel.width <= inside.width && parcel.height <= inside.height;
    let turned = parcel.height <= inside.width && parcel.width <= inside.height;
    straight || turned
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
  compass: prog`
enum Direction {
    North,
    East,
    South,
    West,
}

fn turned(d: Direction, step: char) -> Direction {
    match (d, step) {
        (Direction::North, 'R') | (Direction::South, 'L') => Direction::East,
        (Direction::East, 'R') | (Direction::West, 'L') => Direction::South,
        (Direction::South, 'R') | (Direction::North, 'L') => Direction::West,
        _ => Direction::North,
    }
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
  points: prog`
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

    teams.sort_by(|a, b| {
        if a.points != b.points {
            b.points.cmp(&a.points)
        } else {
            b.runs.cmp(&a.runs)
        }
    });
    for t in &teams {
        println!("{}", t.name);
    }
}
`,
  rooms: prog`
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
        let mut best: Option<usize> = None; // the place of the best room so far
        for (i, room) in rooms.iter().enumerate() {
            if !room.taken && room.beds >= group {
                if best.is_none() || room.beds < rooms[best.unwrap()].beds {
                    best = Some(i);
                }
            }
        }
        match best {
            None => println!("none"),
            Some(i) => {
                println!("{}", rooms[i].number);
                rooms[i].taken = true;
            }
        }
    }
}
`,
}
export default solutions
