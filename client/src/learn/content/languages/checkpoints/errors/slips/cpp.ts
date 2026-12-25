import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  read: {
    stops: swap(s.read, ['not a number\\n";\n', 'not a number\\n";\n            break;\n']),
    'from-zero': swap(s.read, ['"Line " << i', '"Line " << i - 1']),
    begins: swap(s.read, ['            if (used < text.size()) throw std::invalid_argument("letters left over");\n', '']),
  },
  check: {
    'zero-ok': swap(s.check, ['amount <= 0', 'amount < 0']),
    'one-reason': swap(s.check, ['"not above 0"', '"not a number"']),
    begins: swap(s.check, ['    if (used < text.size()) throw std::invalid_argument("not a number");\n', '']),
  },
  save: {
    overwrites: swap(s.save, [String.raw`    {
        std::ofstream out(month + ".txt");
        for (const std::string& line : good) out << line << "\n";
    }`, String.raw`    for (const std::string& line : good) {
        std::ofstream out(month + ".txt");
        out << line << "\n";
    }`]),
    'first-line': swap(s.save, ['while (in >>', 'if (in >>']),
  },
  find: {
    'made-up': swap(s.find, ['": no file\\n"', '": most from nobody, 0\\n"']),
    'same-month': swap(
      s.find,
      ['void look_up(const std::string& month) {', 'void look_up(const std::string& wanted, const std::string& month) {'],
      ['month << ": no file', 'wanted << ": no file'],
      ['month << ": most from', 'wanted << ": most from'],
      ['look_up(wanted);', 'look_up(wanted, month);'],
    ),
  },
  second: {
    order: swap(s.second, ['            second = best;\n', '']),
    twice: swap(s.second, ['mark < best && ', '']),
  },
  warmest: {
    'from-zero': swap(s.warmest, ['*std::max_element(readings.begin(), readings.end())', 'std::max(0, *std::max_element(readings.begin(), readings.end()))']),
    'zero-if-none': swap(s.warmest, ['std::cout << "no readings\\n"', 'std::cout << "0 " << errors << "\\n"']),
    'blank-too': swap(s.warmest, ['        if (line.empty()) continue;\n', '']),
  },
}
export default slips
