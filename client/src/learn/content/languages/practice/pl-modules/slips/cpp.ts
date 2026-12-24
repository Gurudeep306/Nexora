import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  lock: {
    'never-locks': swap(s.lock, ['(tries == 3)', '(tries == -1)']),
    'no-restart': swap(s.lock, ['    if (number == code) {\n        tries = 0;', '    if (number == code) {']),
    'too-soon': swap(s.lock, ['"wrong";', 'tries == 3 ? "locked" : "wrong";']),
  },
  clash: {
    'same-module': swap(s.clash, ['if (owner[name] != module) {', '{']),
    'each-time': swap(s.clash, ['            clash.insert(name);', '            clash.insert(name);\n            std::cout << name << "\\n";'], ['\n    for (const std::string &name : names) {\n        if (clash.contains(name)) std::cout << name << "\\n";\n    }', '']),
  },
  newer: {
    'as-text': swap(s.newer, ['    std::vector<int> x = parts(a), y = parts(b);\n    for (int i = 0; i < 3; i++) {\n        if (x[i] != y[i]) {\n            return x[i] - y[i];\n        }\n    }\n    return 0;', '    return a.compare(b);']),
    'last-part': swap(s.newer, ['int compare(const std::string &a, const std::string &b) {', 'int compare(const std::string &a, const std::string &b) {\n    int last = 0;'], ['     return', '     last ='], ['return 0;', 'return last;']),
    'no-dots': swap(s.newer, ['    std::vector<int> x = parts(a), y = parts(b);\n    for (int i = 0; i < 3; i++) {\n        if (x[i] != y[i]) {\n            return x[i] - y[i];\n        }\n    }\n    return 0;', '    int n = 0, m = 0;\n    for (char ch : a) if (ch != \'.\') n = n * 10 + (ch - \'0\');\n    for (char ch : b) if (ch != \'.\') m = m * 10 + (ch - \'0\');\n    return n - m;']),
  },
  'load-order': {
    'itself-first': swap(s['load-order'], ['    }\n    for (const std::string &other : needs[name]) {\n        load(other);\n    }\n    std::cout << name << "\\n";\n    loaded.insert(name);', '    }\n    std::cout << name << "\\n";\n    loaded.insert(name);\n    for (const std::string &other : needs[name]) {\n        load(other);\n    }']),
    twice: swap(s['load-order'], ['    std::cout << name << "\\n";\n    loaded.insert(name);', '    std::cout << name << "\\n";']),
    'one-step': swap(s['load-order'], ['load(other);', 'std::cout << other << "\\n";']),
  },
}
export default slips
