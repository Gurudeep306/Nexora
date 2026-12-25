import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  'on-top': {
    below: swap(s['on-top'], ['        std::ofstream f("news.txt");\n        f << fresh << "\\n";', '        std::ofstream f("news.txt");'], ['            f << line << "\\n";\n        }\n    }', '            f << line << "\\n";\n        }\n        f << fresh << "\\n";\n    }']),
    'old-gone': swap(s['on-top'], ['        f << fresh << "\\n";\n        for (const std::string &line : old) {\n            f << line << "\\n";\n        }', '        f << fresh << "\\n";']),
  },
  settings: {
    'first-one': swap(s.settings, ['            value = line.substr(name.size() + 1);', '            value = line.substr(name.size() + 1);\n            break;']),
    inside: swap(s.settings, ['        if (line.starts_with(name + "=")) {\n            value = line.substr(name.size() + 1);', '        if (line.find(name + "=") != std::string::npos) {\n            value = line.substr(line.find(name + "=") + name.size() + 1);']),
    'whole-line': swap(s.settings, ['line.substr(name.size() + 1);', 'line;']),
  },
  unpaid: {
    'turned-round': swap(s.unpaid, ['(!paid.contains(name))', '(paid.contains(name))']),
    'same-line': swap(s.unpaid, ['    std::set<std::string> paid;\n    std::ifstream done("paid.txt");\n    for (std::string name; done >> name; ) {\n        paid.insert(name);\n    }', '    std::ifstream done("paid.txt");'], ['        if (!paid.contains(name)) {', '        std::string other;\n        done >> other;\n        if (other != name) {']),
    'part-of-name': swap(s.unpaid, ['    std::set<std::string> paid;', '    std::string paid;'], ['paid.insert(name);', 'paid += name + "\\n";'], ['!paid.contains(name)', 'paid.find(name) == std::string::npos']),
  },
  chat: {
    'last-lost': swap(s.chat, ['        if (colon != std::string::npos) {', '        if (colon != std::string::npos) {\n            if (count > most) {\n                most = count;\n                best = name;\n            }'], ['        count++;\n        if (count > most) {\n            most = count;\n            best = name;\n        }', '        count++;']),
    'last-tie': swap(s.chat, ['(count >', '(count >=']),
    'no-restart': swap(s.chat, ['            name = line.substr(0, colon);\n            count = 0;', '            name = line.substr(0, colon);']),
    'any-colon': swap(s.chat, ['line.find(": ");', "line.find(':');"]),
  },
}
export default slips
