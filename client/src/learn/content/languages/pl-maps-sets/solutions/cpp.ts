import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main } from '../in/cpp'

const solutions: PackSolutions = {
  'phone-book': main(
    prog`
    int n;
    std::cin >> n;
    std::unordered_map<std::string, int> book;
    std::string name;
    for (int i = 0; i < n; i++) {
        int number;
        std::cin >> name >> number;
        book[name] = number;
    }
    std::cin >> name;
    if (book.contains(name)) {
        std::cout << book[name] << "\n";
    } else {
        std::cout << "none\n";
    }
`,
    'string',
    'unordered_map',
  ),
  'no-repeats': main(
    prog`
    std::unordered_set<int> seen;
    int x;
    while (std::cin >> x) {
        if (!seen.contains(x)) {
            std::cout << x << "\n";
            seen.insert(x);
        }
    }
`,
    'unordered_set',
  ),
  anagram: main(
    prog`
    std::string a, b;
    std::cin >> a >> b;
    std::unordered_map<char, int> count;
    for (char c : a) count[c]++;
    for (char c : b) count[c]--;
    bool same = true;
    for (const auto& [c, n] : count) {
        if (n != 0) same = false;
    }
    std::cout << (same ? "yes" : "no") << "\n";
`,
    'string',
    'unordered_map',
  ),
  'word-count': main(
    prog`
    std::map<std::string, int> count;
    std::string w;
    while (std::cin >> w) {
        count[w]++;
    }
    for (const auto& [word, n] : count) {
        std::cout << word << " " << n << "\n";
    }
`,
    'map',
    'string',
  ),
  walk: main(
    prog`
    std::string moves;
    std::cin >> moves;
    int x = 0, y = 0;
    std::set<std::pair<int, int>> seen = {{0, 0}};
    for (char m : moves) {
        if (m == 'L') x--;
        else if (m == 'R') x++;
        else if (m == 'U') y++;
        else y--;
        seen.insert({x, y});
    }
    std::cout << seen.size() << "\n";
`,
    'set',
    'string',
    'utility',
  ),
}
export default solutions
