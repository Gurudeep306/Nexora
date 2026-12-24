import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  joined: {
    over: swap(s.joined, ['fresh[a.size() + i]', 'fresh[i]']),
    turned: swap(s.joined, ['fresh[i]', 'fresh[b.size() + i]'], ['fresh[a.size() + i]', 'fresh[i]']),
  },
  photos: {
    morning: swap(s.photos, ['        boxes[box - 1]++;\n        photos.push_back(boxes);', '        photos.push_back(boxes);\n        boxes[box - 1]++;']),
    'today-only': swap(s.photos, ['    for (int box; std::cin >> box; ) {', '    for (int box; std::cin >> box; ) {\n        boxes = {0, 0, 0};']),
  },
  highest: {
    'second-time': swap(s.highest, ['(stack.size() >', '(stack.size() >=']),
    'never-returns': swap(s.highest, ['        if (word == "-") {\n            stack.pop_back();\n        } else {', '        if (word != "-") {']),
  },
  named: {
    names: swap(s.named, ['#include <string>', '#include <string>\n#include <vector>'], ['std::set<int>', 'std::vector<int>'], ['alive.insert(block);', 'alive.push_back(block);']),
    'every-new': swap(s.named, ['#include <string>', '#include <string>\n#include <vector>'], ['    std::set<int> alive;\n    for (const auto &[name, block] : holds) {\n        if (block != 0) {\n            alive.insert(block);\n        }\n    }', '    std::vector<int> alive(made);']),
  },
}
export default slips
