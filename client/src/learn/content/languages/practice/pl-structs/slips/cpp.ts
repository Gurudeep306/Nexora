import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['    bool turned = parcel.height <= box.width && parcel.width <= box.height;\n    return straight || turned;', '    return straight;']),
    area: swap(s.fits, ['    bool straight = parcel.width <= box.width && parcel.height <= box.height;\n    bool turned = parcel.height <= box.width && parcel.width <= box.height;\n    return straight || turned;', '    return parcel.width * parcel.height <= box.width * box.height;']),
    smaller: swap(s.fits, ['    bool straight = parcel.width <= box.width && parcel.height <= box.height;\n    bool turned = parcel.height <= box.width && parcel.width <= box.height;', '    bool straight = parcel.width < box.width && parcel.height < box.height;\n    bool turned = parcel.height < box.width && parcel.width < box.height;']),
  },
  compass: {
    'no-circle': swap(s.compass, ['#include <iostream>', '#include <algorithm>\n#include <iostream>'], ["    int steps = step == 'R' ? 1 : 3;\n    return static_cast<Direction>((number + steps) % 4);", "    int next = step == 'R' ? std::min(number + 1, 3) : std::max(number - 1, 0);\n    return static_cast<Direction>(next);"]),
    'other-way': swap(s.compass, ["== 'R'", "== 'L'"]),
  },
  points: {
    'points-only': swap(s.points, ['        if (a.points != b.points) {\n            return a.points > b.points;\n        }\n        return a.runs > b.runs;', '        return a.points > b.points;']),
    'runs-first': swap(s.points, ['(a.points != b.points)', '(a.runs == b.runs)']),
    'upside-down': swap(s.points, ['            return a.points > b.points;\n        }\n        return a.runs > b.runs;', '            return a.points < b.points;\n        }\n        return a.runs < b.runs;']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['-1 || rooms[i].beds < rooms[best].beds)', '-1)']),
    'still-free': swap(s.rooms, ['            rooms[best].taken = true;', '            Room given = rooms[best];\n            given.taken = true;']),
    'last-equal': swap(s.rooms, ['rooms[i].beds <', 'rooms[i].beds <=']),
    biggest: swap(s.rooms, ['rooms[i].beds <', 'rooms[i].beds >']),
  },
}
export default slips
