import type { PackSlips } from '../../pack'
import { swap } from '../../swap'
import right from '../solutions/rust'

const slips: PackSlips = {
  total: {
    count: swap(right.total, ['expenses.iter().sum()', 'expenses.len() as i32']),
    last: swap(right.total, ['expenses.iter().sum()', 'expenses[expenses.len() - 1]']),
  },
  refuse: {
    counted: swap(right.refuse, ['refused {amount}");\n            continue;\n', 'refused {amount}");\n']),
    zero: swap(right.refuse, ['amount < 1', 'amount < 0']),
  },
  undo: {
    oldest: swap(right.undo, ['            expenses.pop();', '            if !expenses.is_empty() {\n                expenses.remove(0);\n            }']),
    all: swap(right.undo, ['expenses.pop();', 'expenses.clear();']),
  },
  groups: {
    rows: swap(right.groups, ['in by_category(&expenses)', 'in &expenses']),
    newest: swap(right.groups, ['*sum += amount', '*sum = *amount']),
  },
  order: {
    small: swap(right.order, ['Reverse(*sum)', '*sum'], ['use std::cmp::Reverse;\n', '']),
    equal: swap(right.order, ['    sums.sort_by_key(', '    sums.reverse();\n    sums.sort_by_key(']),
  },
  limits: {
    at: swap(right.limits, ['unwrap_or(&sum)', 'unwrap_or(&(sum + 1))'], ['over > 0', 'over >= 0']),
    first: swap(right.limits, ['limits.insert(words[1].to_string(), amount)', 'limits.entry(words[1].to_string()).or_insert(amount)']),
  },
  count: {
    spaces: swap(right.count, ['line.split_whitespace().count()', "line.split(' ').count()"]),
    empty: swap(right.count, ['.map(|line| line.unwrap())', '.map(|line| line.unwrap()).filter(|line| !line.is_empty())']),
  },
  clean: {
    case: swap(right.clean, ['collect::<String>().to_lowercase()', 'collect::<String>()']),
    dash: swap(right.clean, ['.filter(|word| !word.is_empty())', '']),
  },
  top: {
    reverse: swap(right.top, ['a.cmp(b)', 'b.cmp(a)']),
    all: swap(right.top, ['    names.truncate(TOP);\n', ''], ['const TOP: usize = 3;\n\n', '']),
  },
  ignore: {
    late: swap(right.ignore, ['.filter(|word| !ignored.contains(word))', ''], ['names.truncate(TOP);\n', 'names.truncate(TOP);\n    names.retain(|word| !ignored.contains(word));\n']),
    gone: swap(right.ignore, ['            words += 1;', '            if ignored.contains(&word) {\n                continue;\n            }\n            words += 1;']),
    titled: swap(right.ignore, ['&lines.remove(0)', '&lines[0]'], ['let mut lines:', 'let lines:']),
  },
  where: {
    twice: swap(right.where, ['            if on.last() != Some(&number) {\n                on.push(number);\n            }', '            on.push(number);']),
    zero: swap(right.where, ['(i + 1).to_string()', 'i.to_string()']),
  },
  lengths: {
    different: swap(right.lengths, ['            *lengths.entry(word.len()).or_insert(0) += 1;', '            if !counts.contains_key(&word) {\n                *lengths.entry(word.len()).or_insert(0) += 1;\n            }']),
    gaps: swap(right.lengths, ['    for (length, count) in &lengths {\n        println!("{length} {}", "#".repeat(*count));', '    let longest = *lengths.keys().max().unwrap();\n    for length in 1..=longest {\n        println!("{length} {}", "#".repeat(*lengths.get(&length).unwrap_or(&0)));']),
  },
  place: {
    turned: swap(right.place, ['r + 1, c + 1', 'c + 1, r + 1']),
    zero: swap(right.place, ['r + 1, c + 1', 'r, c']),
  },
  walk: {
    through: swap(right.walk, ['        let next = cell(&grid, r + down, c + right);\n        if next == \'#\' {\n            continue;\n        }\n', '']),
    stops: swap(right.walk, ['continue;', 'break;']),
  },
  coins: {
    again: swap(right.coins, ['        grid[r as usize][c as usize] = \'.\';\n', ''], ['let mut grid', 'let grid']),
    floor: swap(right.coins, ['        if next == \'o\' {\n            coins += 1;\n        }', '        coins += 1;']),
  },
  door: {
    once: swap(right.door, ['            has_key = true;\n        }\n', "            has_key = true;\n        }\n        if next == 'D' {\n            has_key = false;\n        }\n"]),
    open: swap(right.door, ['return has_key;', 'return true;']),
    wall: swap(right.door, ['return has_key;', 'return false;']),
  },
  lamp: {
    bumps: swap(right.lamp, ['        if !can_enter(next', '        steps += 1;\n        if !can_enter(next'], ['        c += right;\n        steps += 1;\n', '        c += right;\n']),
    last: swap(right.lamp, ["        if next == 'X' {", '        if steps == oil {\n            end = "dark";\n            break;\n        }\n        if next == \'X\' {']),
  },
  draw: {
    trail: swap(right.draw, ['    grid[r as usize][c as usize] = \'.\';\n    let mut coins', '    let mut coins']),
    hidden: swap(right.draw, ['    grid[r as usize][c as usize] = \'@\';\n', '']),
  },
}
export default slips
