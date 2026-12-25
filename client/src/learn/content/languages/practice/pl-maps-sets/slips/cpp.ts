import type { PackSlips } from '../../../pack'
import { swap } from '../../../swap'
import s from '../solutions/cpp'

const slips: PackSlips = {
  inside: {
    ever: swap(s.inside, ['        if (inside.contains(name)) {\n            inside.erase(name);\n        } else {\n            inside.insert(name);\n        }', '        inside.insert(name);']),
    'gone-for-good': swap(s.inside, ['    std::set<std::string> inside;', '    std::set<std::string> inside;\n    std::set<std::string> gone;'], ['            inside.erase(name);\n        } else {', '                inside.erase(name);\n                gone.insert(name);\n            } else if (!gone.contains(name)) {']),
  },
  socks: {
    half: swap(s.socks, ['    std::map<std::string, int> count;\n    for (const std::string &sock : socks) {\n        count[sock]++;\n    }\n    int pairs = 0;\n    for (const auto &[colour, n] : count) {\n        pairs += n / 2;\n    }', '    int pairs = socks.size() / 2;']),
    colours: swap(s.socks, ['pairs += n / 2;', 'if (n >= 2) pairs++;']),
  },
  letters: {
    'last-one': swap(s.letters, ['groups[name[0]].push_back(name);', 'groups[name[0]] = {name};']),
    'as-they-came': swap(s.letters, ['    for (const std::string &name : names) {', '    std::string order;\n    for (const std::string &name : names) {\n        if (!groups.contains(name[0])) order += name[0];'], ['    for (const auto &[letter, group] : groups) {\n        std::cout << letter;\n        for (const std::string &name : group) {', '    for (char letter : order) {\n        std::cout << letter;\n        for (const std::string &name : groups[letter]) {']),
  },
  tickets: {
    'top-ticket': swap(s.tickets, ['    std::set<std::string> reached;\n    for (const auto &[from, to] : next) {\n        reached.insert(to);\n    }\n    std::string city;\n    for (const std::string &from : cities) {\n        if (!reached.contains(from)) {\n            city = from;\n        }\n    }', '    std::string city = cities[0];']),
    'one-short': swap(s.tickets, ['    std::cout << city << "\\n";\n    while (next.contains(city)) {\n        city = next[city];\n        std::cout << city << "\\n";', '    while (next.contains(city)) {\n        std::cout << city << "\\n";\n        city = next[city];']),
    pile: swap(s.tickets, ['    std::set<std::string> reached;\n    for (const auto &[from, to] : next) {\n        reached.insert(to);\n    }\n    std::string city;\n    for (const std::string &from : cities) {\n        if (!reached.contains(from)) {\n            city = from;\n        }\n    }\n    std::cout << city << "\\n";\n    while (next.contains(city)) {\n        city = next[city];\n        std::cout << city << "\\n";', '    for (const std::string &from : cities) {\n        std::cout << from << "\\n";\n        if (!next.contains(next[from])) std::cout << next[from] << "\\n";']),
  },
}
export default slips
