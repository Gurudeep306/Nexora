import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  total: prog`
use std::io;

fn total(expenses: &[i32]) -> i32 {
    expenses.iter().sum()
}

fn main() {
    let mut expenses: Vec<i32> = Vec::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        let amount: i32 = words[2].parse().unwrap();
        expenses.push(amount);
    }
    println!("total {}", total(&expenses));
}
`,
  refuse: prog`
use std::io;

fn total(expenses: &[i32]) -> i32 {
    expenses.iter().sum()
}

fn main() {
    let mut expenses: Vec<i32> = Vec::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        let amount: i32 = words[2].parse().unwrap();
        if amount < 1 {
            println!("refused {amount}");
            continue;
        }
        expenses.push(amount);
    }
    println!("total {}", total(&expenses));
}
`,
  undo: prog`
use std::io;

fn total(expenses: &[i32]) -> i32 {
    expenses.iter().sum()
}

fn main() {
    let mut expenses: Vec<i32> = Vec::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "undo" {
            expenses.pop();
            continue;
        }
        let amount: i32 = words[2].parse().unwrap();
        if amount < 1 {
            println!("refused {amount}");
            continue;
        }
        expenses.push(amount);
    }
    println!("total {}", total(&expenses));
}
`,
  groups: prog`
use std::io;

fn total(expenses: &[(String, i32)]) -> i32 {
    expenses.iter().map(|(_, amount)| amount).sum()
}

fn by_category(expenses: &[(String, i32)]) -> Vec<(String, i32)> {
    let mut sums: Vec<(String, i32)> = Vec::new();
    for (category, amount) in expenses {
        match sums.iter_mut().find(|(name, _)| name == category) {
            Some((_, sum)) => *sum += amount,
            None => sums.push((category.clone(), *amount)),
        }
    }
    sums
}

fn main() {
    let mut expenses: Vec<(String, i32)> = Vec::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "undo" {
            expenses.pop();
            continue;
        }
        let amount: i32 = words[2].parse().unwrap();
        if amount < 1 {
            println!("refused {amount}");
            continue;
        }
        expenses.push((words[1].to_string(), amount));
    }

    for (category, sum) in by_category(&expenses) {
        println!("{category} {sum}");
    }
    println!("total {}", total(&expenses));
}
`,
  order: prog`
use std::cmp::Reverse;
use std::io;

fn total(expenses: &[(String, i32)]) -> i32 {
    expenses.iter().map(|(_, amount)| amount).sum()
}

fn by_category(expenses: &[(String, i32)]) -> Vec<(String, i32)> {
    let mut sums: Vec<(String, i32)> = Vec::new();
    for (category, amount) in expenses {
        match sums.iter_mut().find(|(name, _)| name == category) {
            Some((_, sum)) => *sum += amount,
            None => sums.push((category.clone(), *amount)),
        }
    }
    sums
}

fn main() {
    let mut expenses: Vec<(String, i32)> = Vec::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "undo" {
            expenses.pop();
            continue;
        }
        let amount: i32 = words[2].parse().unwrap();
        if amount < 1 {
            println!("refused {amount}");
            continue;
        }
        expenses.push((words[1].to_string(), amount));
    }

    let mut sums = by_category(&expenses);
    sums.sort_by_key(|(_, sum)| Reverse(*sum));
    for (category, sum) in sums {
        println!("{category} {sum}");
    }
    println!("total {}", total(&expenses));
}
`,
  limits: prog`
use std::cmp::Reverse;
use std::collections::HashMap;
use std::io;

fn total(expenses: &[(String, i32)]) -> i32 {
    expenses.iter().map(|(_, amount)| amount).sum()
}

fn by_category(expenses: &[(String, i32)]) -> Vec<(String, i32)> {
    let mut sums: Vec<(String, i32)> = Vec::new();
    for (category, amount) in expenses {
        match sums.iter_mut().find(|(name, _)| name == category) {
            Some((_, sum)) => *sum += amount,
            None => sums.push((category.clone(), *amount)),
        }
    }
    sums
}

fn main() {
    let mut expenses: Vec<(String, i32)> = Vec::new();
    let mut limits: HashMap<String, i32> = HashMap::new();
    for line in io::stdin().lines() {
        let line = line.unwrap();
        let words: Vec<&str> = line.split_whitespace().collect();
        if words[0] == "undo" {
            expenses.pop();
            continue;
        }
        let amount: i32 = words[2].parse().unwrap();
        if words[0] == "limit" {
            limits.insert(words[1].to_string(), amount);
            continue;
        }
        if amount < 1 {
            println!("refused {amount}");
            continue;
        }
        expenses.push((words[1].to_string(), amount));
    }

    let mut sums = by_category(&expenses);
    sums.sort_by_key(|(_, sum)| Reverse(*sum));
    for (category, sum) in sums {
        let over = sum - limits.get(&category).unwrap_or(&sum);
        let mut line = format!("{category} {sum}");
        if over > 0 {
            line += &format!(" over by {over}");
        }
        println!("{line}");
    }
    println!("total {}", total(&expenses));
}
`,
  count: prog`
use std::io;

fn main() {
    let lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let mut words = 0;
    for line in &lines {
        words += line.split_whitespace().count();
    }

    println!("lines {}", lines.len());
    println!("words {words}");
}
`,
  clean: prog`
use std::collections::HashSet;
use std::io;

fn clean(word: &str) -> String {
    word.chars().filter(char::is_ascii_alphabetic).collect::<String>().to_lowercase()
}

fn words_of(line: &str) -> Vec<String> {
    line.split_whitespace().map(clean).filter(|word| !word.is_empty()).collect()
}

fn main() {
    let lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let mut words = 0;
    let mut different: HashSet<String> = HashSet::new();
    for line in &lines {
        for word in words_of(line) {
            words += 1;
            different.insert(word);
        }
    }

    println!("lines {}", lines.len());
    println!("words {words}");
    println!("different {}", different.len());
}
`,
  top: prog`
use std::collections::HashMap;
use std::io;

fn clean(word: &str) -> String {
    word.chars().filter(char::is_ascii_alphabetic).collect::<String>().to_lowercase()
}

fn words_of(line: &str) -> Vec<String> {
    line.split_whitespace().map(clean).filter(|word| !word.is_empty()).collect()
}

const TOP: usize = 3;

fn most_used(counts: &HashMap<String, i32>) -> Vec<&String> {
    let mut names: Vec<&String> = counts.keys().collect();
    names.sort_by(|a, b| counts[*b].cmp(&counts[*a]).then(a.cmp(b)));
    names.truncate(TOP);
    names
}

fn main() {
    let lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let mut words = 0;
    let mut counts: HashMap<String, i32> = HashMap::new();
    for line in &lines {
        for word in words_of(line) {
            words += 1;
            *counts.entry(word).or_insert(0) += 1;
        }
    }

    println!("lines {}", lines.len());
    println!("words {words}");
    println!("different {}", counts.len());
    for word in most_used(&counts) {
        println!("{word} {}", counts[word]);
    }
}
`,
  ignore: prog`
use std::collections::HashMap;
use std::io;

fn clean(word: &str) -> String {
    word.chars().filter(char::is_ascii_alphabetic).collect::<String>().to_lowercase()
}

fn words_of(line: &str) -> Vec<String> {
    line.split_whitespace().map(clean).filter(|word| !word.is_empty()).collect()
}

const TOP: usize = 3;

fn most_used<'a>(counts: &'a HashMap<String, i32>, ignored: &[String]) -> Vec<&'a String> {
    let mut names: Vec<&String> = counts.keys().filter(|word| !ignored.contains(word)).collect();
    names.sort_by(|a, b| counts[*b].cmp(&counts[*a]).then(a.cmp(b)));
    names.truncate(TOP);
    names
}

fn main() {
    let mut lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let ignored = words_of(&lines.remove(0));
    let mut words = 0;
    let mut counts: HashMap<String, i32> = HashMap::new();
    for line in &lines {
        for word in words_of(line) {
            words += 1;
            *counts.entry(word).or_insert(0) += 1;
        }
    }

    println!("lines {}", lines.len());
    println!("words {words}");
    println!("different {}", counts.len());
    for word in most_used(&counts, &ignored) {
        println!("{word} {}", counts[word]);
    }
}
`,
  where: prog`
use std::collections::HashMap;
use std::io;

fn clean(word: &str) -> String {
    word.chars().filter(char::is_ascii_alphabetic).collect::<String>().to_lowercase()
}

fn words_of(line: &str) -> Vec<String> {
    line.split_whitespace().map(clean).filter(|word| !word.is_empty()).collect()
}

const TOP: usize = 3;

fn most_used<'a>(counts: &'a HashMap<String, i32>, ignored: &[String]) -> Vec<&'a String> {
    let mut names: Vec<&String> = counts.keys().filter(|word| !ignored.contains(word)).collect();
    names.sort_by(|a, b| counts[*b].cmp(&counts[*a]).then(a.cmp(b)));
    names.truncate(TOP);
    names
}

fn main() {
    let mut lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let ignored = words_of(&lines.remove(0));
    let mut words = 0;
    let mut counts: HashMap<String, i32> = HashMap::new();
    let mut found_on: HashMap<String, Vec<String>> = HashMap::new();
    for (i, line) in lines.iter().enumerate() {
        for word in words_of(line) {
            words += 1;
            let number = (i + 1).to_string();
            let on = found_on.entry(word.clone()).or_default();
            if on.last() != Some(&number) {
                on.push(number);
            }
            *counts.entry(word).or_insert(0) += 1;
        }
    }

    println!("lines {}", lines.len());
    println!("words {words}");
    println!("different {}", counts.len());
    for word in most_used(&counts, &ignored) {
        println!("{word} {}: {}", counts[word], found_on[word].join(" "));
    }
}
`,
  lengths: prog`
use std::collections::{BTreeMap, HashMap};
use std::io;

fn clean(word: &str) -> String {
    word.chars().filter(char::is_ascii_alphabetic).collect::<String>().to_lowercase()
}

fn words_of(line: &str) -> Vec<String> {
    line.split_whitespace().map(clean).filter(|word| !word.is_empty()).collect()
}

const TOP: usize = 3;

fn most_used<'a>(counts: &'a HashMap<String, i32>, ignored: &[String]) -> Vec<&'a String> {
    let mut names: Vec<&String> = counts.keys().filter(|word| !ignored.contains(word)).collect();
    names.sort_by(|a, b| counts[*b].cmp(&counts[*a]).then(a.cmp(b)));
    names.truncate(TOP);
    names
}

fn main() {
    let mut lines: Vec<String> = io::stdin().lines().map(|line| line.unwrap()).collect();
    let ignored = words_of(&lines.remove(0));
    let mut words = 0;
    let mut counts: HashMap<String, i32> = HashMap::new();
    let mut found_on: HashMap<String, Vec<String>> = HashMap::new();
    let mut lengths: BTreeMap<usize, usize> = BTreeMap::new();
    for (i, line) in lines.iter().enumerate() {
        for word in words_of(line) {
            words += 1;
            *lengths.entry(word.len()).or_insert(0) += 1;
            let number = (i + 1).to_string();
            let on = found_on.entry(word.clone()).or_default();
            if on.last() != Some(&number) {
                on.push(number);
            }
            *counts.entry(word).or_insert(0) += 1;
        }
    }

    println!("lines {}", lines.len());
    println!("words {words}");
    println!("different {}", counts.len());
    for word in most_used(&counts, &ignored) {
        println!("{word} {}: {}", counts[word], found_on[word].join(" "));
    }
    for (length, count) in &lengths {
        println!("{length} {}", "#".repeat(*count));
    }
}
`,
  place: prog`
use std::io;

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let (r, c) = find(&grid, '@');
    println!("at {} {}", r + 1, c + 1);
}
`,
  walk: prog`
use std::io;

fn step(way: char) -> (i32, i32) {
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
}

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

/// What stands at a place; off the map it is wall.
fn cell(grid: &[Vec<char>], r: i32, c: i32) -> char {
    if r < 0 || r as usize == grid.len() || c < 0 || c as usize == grid[0].len() {
        return '#';
    }
    grid[r as usize][c as usize]
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let (mut r, mut c) = find(&grid, '@');
    for way in words[rows + 1].chars() {
        let (down, right) = step(way);
        let next = cell(&grid, r + down, c + right);
        if next == '#' {
            continue;
        }
        r += down;
        c += right;
    }
    println!("at {} {}", r + 1, c + 1);
}
`,
  coins: prog`
use std::io;

fn step(way: char) -> (i32, i32) {
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
}

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

/// What stands at a place; off the map it is wall.
fn cell(grid: &[Vec<char>], r: i32, c: i32) -> char {
    if r < 0 || r as usize == grid.len() || c < 0 || c as usize == grid[0].len() {
        return '#';
    }
    grid[r as usize][c as usize]
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let mut grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let (mut r, mut c) = find(&grid, '@');
    let mut coins = 0;
    for way in words[rows + 1].chars() {
        let (down, right) = step(way);
        let next = cell(&grid, r + down, c + right);
        if next == '#' {
            continue;
        }
        r += down;
        c += right;
        if next == 'o' {
            coins += 1;
        }
        grid[r as usize][c as usize] = '.';
    }
    println!("at {} {}", r + 1, c + 1);
    println!("coins {coins}");
}
`,
  door: prog`
use std::io;

fn step(way: char) -> (i32, i32) {
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
}

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

/// What stands at a place; off the map it is wall.
fn cell(grid: &[Vec<char>], r: i32, c: i32) -> char {
    if r < 0 || r as usize == grid.len() || c < 0 || c as usize == grid[0].len() {
        return '#';
    }
    grid[r as usize][c as usize]
}

fn can_enter(cell: char, has_key: bool) -> bool {
    if cell == 'D' {
        return has_key;
    }
    cell != '#'
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let mut grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let (mut r, mut c) = find(&grid, '@');
    let mut coins = 0;
    let mut has_key = false;
    for way in words[rows + 1].chars() {
        let (down, right) = step(way);
        let next = cell(&grid, r + down, c + right);
        if !can_enter(next, has_key) {
            continue;
        }
        r += down;
        c += right;
        if next == 'o' {
            coins += 1;
        }
        if next == 'k' {
            has_key = true;
        }
        grid[r as usize][c as usize] = '.';
    }
    println!("at {} {}", r + 1, c + 1);
    println!("coins {coins}");
}
`,
  lamp: prog`
use std::io;

fn step(way: char) -> (i32, i32) {
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
}

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

/// What stands at a place; off the map it is wall.
fn cell(grid: &[Vec<char>], r: i32, c: i32) -> char {
    if r < 0 || r as usize == grid.len() || c < 0 || c as usize == grid[0].len() {
        return '#';
    }
    grid[r as usize][c as usize]
}

fn can_enter(cell: char, has_key: bool) -> bool {
    if cell == 'D' {
        return has_key;
    }
    cell != '#'
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let mut grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let oil: i32 = words[rows + 2].parse().unwrap();
    let (mut r, mut c) = find(&grid, '@');
    let mut coins = 0;
    let mut has_key = false;
    let mut steps = 0;
    let mut end = "inside";
    for way in words[rows + 1].chars() {
        let (down, right) = step(way);
        let next = cell(&grid, r + down, c + right);
        if !can_enter(next, has_key) {
            continue;
        }
        r += down;
        c += right;
        steps += 1;
        if next == 'o' {
            coins += 1;
        }
        if next == 'k' {
            has_key = true;
        }
        if next == 'X' {
            end = "out";
            break;
        }
        grid[r as usize][c as usize] = '.';
        if steps == oil {
            end = "dark";
            break;
        }
    }
    println!("at {} {}", r + 1, c + 1);
    println!("coins {coins}");
    println!("{end}, steps {steps}");
}
`,
  draw: prog`
use std::io;

fn step(way: char) -> (i32, i32) {
    match way {
        'n' => (-1, 0),
        'e' => (0, 1),
        's' => (1, 0),
        _ => (0, -1),
    }
}

fn find(grid: &[Vec<char>], mark: char) -> (i32, i32) {
    for (r, row) in grid.iter().enumerate() {
        for (c, &cell) in row.iter().enumerate() {
            if cell == mark {
                return (r as i32, c as i32);
            }
        }
    }
    panic!("{mark} is not on the map");
}

/// What stands at a place; off the map it is wall.
fn cell(grid: &[Vec<char>], r: i32, c: i32) -> char {
    if r < 0 || r as usize == grid.len() || c < 0 || c as usize == grid[0].len() {
        return '#';
    }
    grid[r as usize][c as usize]
}

fn can_enter(cell: char, has_key: bool) -> bool {
    if cell == 'D' {
        return has_key;
    }
    cell != '#'
}

fn main() {
    let input = io::read_to_string(io::stdin()).unwrap();
    let words: Vec<&str> = input.split_whitespace().collect();
    let rows: usize = words[0].parse().unwrap();
    let mut grid: Vec<Vec<char>> = words[1..=rows].iter().map(|row| row.chars().collect()).collect();
    let oil: i32 = words[rows + 2].parse().unwrap();
    let (mut r, mut c) = find(&grid, '@');
    grid[r as usize][c as usize] = '.';
    let mut coins = 0;
    let mut has_key = false;
    let mut steps = 0;
    let mut end = "inside";
    for way in words[rows + 1].chars() {
        let (down, right) = step(way);
        let next = cell(&grid, r + down, c + right);
        if !can_enter(next, has_key) {
            continue;
        }
        r += down;
        c += right;
        steps += 1;
        if next == 'o' {
            coins += 1;
        }
        if next == 'k' {
            has_key = true;
        }
        if next == 'X' {
            end = "out";
            break;
        }
        grid[r as usize][c as usize] = '.';
        if steps == oil {
            end = "dark";
            break;
        }
    }
    println!("at {} {}", r + 1, c + 1);
    println!("coins {coins}");
    println!("{end}, steps {steps}");
    grid[r as usize][c as usize] = '@';
    for row in &grid {
        println!("{}", row.iter().collect::<String>());
    }
}
`,
}
export default solutions
