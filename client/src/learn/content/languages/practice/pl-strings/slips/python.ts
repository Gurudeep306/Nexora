import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/python'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['print(s[start + 1:end])', 'print(s[start:end + 1])']),
    'first-close': swap(s.station, ['end = s.find(")", start)\nif start == -1 or end == -1:', 'end = s.find(")")\nif start == -1 or end == -1 or end < start:']),
    'to-the-end': swap(s.station, ['1:end])', '1:])']),
  },
  surname: {
    'comma-end': swap(s.surname, ['".join(result))', '".join(result) + ", ")']),
    glued: swap(s.surname, ['1:] + " " +', '1:]+']),
    lost: swap(s.surname, ['        name = name[space + 1:] + " " + name[:space]\n    result.append(name)', '        result.append(name[space + 1:] + " " + name[:space])']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['60:02}")', '60}")']),
    hundred: swap(s.playlist, ['total = 0', 'all_minutes = all_seconds = 0'], ['    total += int(minutes) * 60 + int(seconds)\nprint(f"{total // 60}:{total % 60:02}")', '    all_minutes += int(minutes)\n    all_seconds += int(seconds)\nprint(f"{all_minutes}:{all_seconds:02}")']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 and left % 2 == 1:', '% 3 == 0:']),
    twos: swap(s.lakhs, ['>= 3 and left % 2 == 1:', '% 2 == 0:']),
    front: swap(s.lakhs, ['i > 0 and left', 'left']),
  },
}
export default slips
