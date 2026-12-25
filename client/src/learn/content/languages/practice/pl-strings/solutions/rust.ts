import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  station: prog`
fn main() {
    // This part reads the line s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim_end();

    let mut inside = "none";
    if let Some((_, rest)) = s.split_once('(') {
        if let Some((piece, _)) = rest.split_once(')') {
            inside = piece;
        }
    }
    println!("{inside}");
}
`,
  surname: prog`
fn main() {
    // This part reads the line s.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let s = text.trim_end();

    let mut names: Vec<String> = Vec::new();
    for name in s.split(',') {
        match name.split_once(' ') {
            Some((first, last)) => names.push(format!("{last} {first}")),
            None => names.push(name.to_string()),
        }
    }
    println!("{}", names.join(", "));
}
`,
  playlist: prog`
fn main() {
    // This part reads the songs.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let songs: Vec<&str> = text.split_whitespace().collect();

    let mut total = 0;
    for song in songs {
        let (minutes, seconds) = song.split_once(':').unwrap();
        total += minutes.parse::<i32>().unwrap() * 60 + seconds.parse::<i32>().unwrap();
    }
    println!("{}:{:02}", total / 60, total % 60);
}
`,
  lakhs: prog`
fn main() {
    // This part reads the number as a text.
    let text = std::io::read_to_string(std::io::stdin()).unwrap();
    let digits = text.trim_end();

    let mut result = String::new();
    for (i, digit) in digits.chars().enumerate() {
        let left = digits.len() - i;
        if i > 0 && left >= 3 && left % 2 == 1 {
            result.push(',');
        }
        result.push(digit);
    }
    println!("{result}");
}
`,
}
export default solutions
