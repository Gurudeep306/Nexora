import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  station: {
    'with-brackets': swap(s.station, ['s.substr(open + 1, close - open -', 's.substr(open, close - open +']),
    'first-close': swap(s.station, ["    auto close = s.find(')', open);\n    if (open == std::string::npos || close == std::string::npos) {", "    auto close = s.find(')');\n    if (open == std::string::npos || close == std::string::npos || close < open) {"]),
    'to-the-end': swap(s.station, ['1, close - open - 1)', '1)']),
  },
  surname: {
    'comma-end': swap(s.surname, ['        if (!result.empty()) {\n            result += ", ";\n        }\n        result += name;', '        result += name + ", ";']),
    glued: swap(s.surname, ['1) + " " +', '1)+']),
    lost: swap(s.surname, ['        if (space != std::string::npos) {\n            name = name.substr(space + 1) + " " + name.substr(0, space);\n        }', '        if (space == std::string::npos) {\n            continue;\n        }\n        name = name.substr(space + 1) + " " + name.substr(0, space);']),
  },
  playlist: {
    'no-zero': swap(s.playlist, ['(rest < 10 ? "0" : "") << rest', 'rest']),
    hundred: swap(s.playlist, ['int total', 'int all_minutes = 0, rest'], ['        total += minutes * 60 + seconds;\n    }\n    int rest = total % 60;\n    std::cout << total / 60 << ":" << (rest < 10 ? "0" : "") << rest << "\\n";', '        all_minutes += minutes;\n        rest += seconds;\n    }\n    std::cout << all_minutes << ":" << (rest < 10 ? "0" : "") << rest << "\\n";']),
  },
  lakhs: {
    threes: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 3 == 0)']),
    twos: swap(s.lakhs, ['>= 3 && left % 2 == 1)', '% 2 == 0)']),
    front: swap(s.lakhs, ['(i > 0 && left', '(left']),
  },
}
export default slips
