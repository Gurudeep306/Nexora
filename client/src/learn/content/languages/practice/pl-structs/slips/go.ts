import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/go'

const slips: PackSlips = {
  fits: {
    'straight-only': swap(s.fits, ['\tturned := parcel.height <= box.width && parcel.width <= box.height\n\treturn straight || turned', '\treturn straight']),
    area: swap(s.fits, ['\tstraight := parcel.width <= box.width && parcel.height <= box.height\n\tturned := parcel.height <= box.width && parcel.width <= box.height\n\treturn straight || turned', '\treturn parcel.width*parcel.height <= box.width*box.height']),
    smaller: swap(s.fits, ['\tstraight := parcel.width <= box.width && parcel.height <= box.height\n\tturned := parcel.height <= box.width && parcel.width <= box.height', '\tstraight := parcel.width < box.width && parcel.height < box.height\n\tturned := parcel.height < box.width && parcel.width < box.height']),
  },
  compass: {
    'no-circle': swap(s.compass, ['\t\treturn (d + 1) % 4\n\t}\n\treturn (d + 3) % 4', '\t\treturn min(d+1, West)\n\t}\n\treturn max(d-1, North)']),
    'other-way': swap(s.compass, ["== 'R'", "== 'L'"]),
  },
  points: {
    'points-only': swap(s.points, ['\t\tif a.points != b.points {\n\t\t\treturn b.points - a.points\n\t\t}\n\t\treturn b.runs - a.runs', '\t\treturn b.points - a.points']),
    'runs-first': swap(s.points, ['a.points != b.points', 'a.runs == b.runs']),
    'upside-down': swap(s.points, ['\t\t\treturn b.points - a.points\n\t\t}\n\t\treturn b.runs - a.runs', '\t\t\treturn a.points - b.points\n\t\t}\n\t\treturn a.runs - b.runs']),
  },
  rooms: {
    'first-big': swap(s.rooms, ['|| room.beds < rooms[best].beds {', '{']),
    'still-free': swap(s.rooms, ['\t\t\trooms[best].taken = true', '\t\t\tgiven := rooms[best]\n\t\t\tgiven.taken = true']),
    'last-equal': swap(s.rooms, ['room.beds <', 'room.beds <=']),
    biggest: swap(s.rooms, ['room.beds <', 'room.beds >']),
  },
}
export default slips
