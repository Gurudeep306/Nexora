import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/rust'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['    let turned = parcel.height <= inside.width && parcel.width <= inside.height;\n    straight || turned', '    straight']),
    area: swap(s.fits, ['    let straight = parcel.width <= inside.width && parcel.height <= inside.height;\n    let turned = parcel.height <= inside.width && parcel.width <= inside.height;\n    straight || turned', '    parcel.width * parcel.height <= inside.width * inside.height']),
    smaller: swap(s.fits, ['    let straight = parcel.width <= inside.width && parcel.height <= inside.height;\n    let turned = parcel.height <= inside.width && parcel.width <= inside.height;', '    let straight = parcel.width < inside.width && parcel.height < inside.height;\n    let turned = parcel.height < inside.width && parcel.width < inside.height;']),
  },
  compass: {
    'no-circle': swap(s.compass, ["(Direction::North, 'L')", "(Direction::West, 'R')"]),
    'other-way': swap(s.compass, ["        (Direction::North, 'R') | (Direction::South, 'L') => Direction::East,\n        (Direction::East, 'R') | (Direction::West, 'L') => Direction::South,\n        (Direction::South, 'R') | (Direction::North, 'L') => Direction::West,", "        (Direction::North, 'L') | (Direction::South, 'R') => Direction::East,\n        (Direction::East, 'L') | (Direction::West, 'R') => Direction::South,\n        (Direction::South, 'L') | (Direction::North, 'R') => Direction::West,"]),
  },
  points: {
    'points-only': swap(s.points, ['    teams.sort_by(|a, b| {\n        if a.points != b.points {\n            b.points.cmp(&a.points)\n        } else {\n            b.runs.cmp(&a.runs)\n        }\n    });', '    teams.sort_by(|a, b| b.points.cmp(&a.points));']),
    'runs-first': swap(s.points, ['a.points != b.points', 'a.runs == b.runs']),
    'upside-down': swap(s.points, ['            b.points.cmp(&a.points)\n        } else {\n            b.runs.cmp(&a.runs)', '            a.points.cmp(&b.points)\n        } else {\n            a.runs.cmp(&b.runs)']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['|| room.beds < rooms[best.unwrap()].beds {', '{']),
    'still-free': swap(s.rooms, ['                rooms[i].taken = true;', '                let mut given = Room { number: rooms[i].number, beds: rooms[i].beds, taken: false };\n                given.taken = true;\n                rooms[i].taken = !given.taken;']),
    'last-equal': swap(s.rooms, ['room.beds <', 'room.beds <=']),
    biggest: swap(s.rooms, ['room.beds <', 'room.beds >']),
  },
}
export default slips
