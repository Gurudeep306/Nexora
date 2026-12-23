import type { PackSlips } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'clock-on': {
    untouched: swap(s['clock-on'], ['int &hour, int &minute', 'int hour, int minute']),
    seventy: swap(s['clock-on'], ['    minute += passed;\n    if (minute >= 60) {\n        minute -= 60;\n        hour = (hour + 1) % 24;\n    }', '    minute += passed;']),
    sixty: swap(s['clock-on'], ['    if (minute >= 60) {', '    if (minute > 60) {']),
  },
  'back-of-queue': {
    lost: swap(s['back-of-queue'], ['    int first = queue[0];\n    for (int i = 1; i < (int)queue.size(); i++) {\n        queue[i - 1] = queue[i];\n    }\n    int last = (int)queue.size() - 1;\n    queue[last] = first;', '    for (int i = 1; i < (int)queue.size(); i++) {\n        queue[i - 1] = queue[i];\n    }\n    int last = (int)queue.size() - 1;\n    queue[last] = queue[0];']),
    same: prog`
#include <iostream>
#include <vector>

void next_turn(std::vector<int> &queue) {
    // nothing reaches the list
}

int main() {
    // This part reads queue.
    std::vector<int> queue;
    for (int x; std::cin >> x; ) queue.push_back(x);

    for (int x : queue) std::cout << x << " ";
    std::cout << "\n";
}
`,
  },
  pour: {
    spill: swap(s.pour, ['int amount = room - to;\n    if (from < amount) {\n        amount = from;\n    }', 'int amount = from;']),
    magic: swap(s.pour, ['from -= amount;\n', '']),
  },
  'in-place': {
    spoiled: swap(s['in-place'], ['int in_place(const std::vector<int> &row) {\n    std::vector<int> own', 'int in_place(std::vector<int> &row) {\n    std::vector<int> &own']),
    movers: swap(s['in-place'], ['own[i] == row[i]', 'own[i] != row[i]']),
  },
}
export default slips
