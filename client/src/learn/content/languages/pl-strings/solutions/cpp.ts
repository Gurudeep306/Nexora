import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'
import { main, read, readTwo } from '../in/cpp'

const solutions: PackSolutions = {
  'every-start': main(
    readTwo +
      prog`
    auto at = text.find(w);
    if (at == std::string::npos) {
        std::cout << "none\n";
    }
    while (at != std::string::npos) {
        std::cout << at << "\n";
        at = text.find(w, at + 1);
    }
`,
  ),
  'after-at': main(
    read +
      prog`
    auto at = s.find('@');
    if (at == std::string::npos) {
        std::cout << "none\n";
    } else {
        std::cout << s.substr(at + 1) << "\n";
    }
`,
  ),
  'sum-fields': main(
    read +
      prog`
    std::istringstream in(s);
    std::string field;
    int total = 0;
    while (std::getline(in, field, ',')) {
        if (!field.empty()) {
            total += std::stoi(field);
        }
    }
    std::cout << total << "\n";
`,
    ['sstream'],
  ),
  squeeze: main(
    read +
      prog`
    std::string out;
    for (std::size_t i = 0; i < s.size(); i++) {
        if (i == 0 || s[i] != s[i - 1]) {
            out += s[i];
        }
    }
    std::cout << out << "\n";
`,
  ),
  double: main(
    read +
      prog`
    std::size_t used = 0;
    int n = 0;
    try {
        n = std::stoi(s, &used);
    } catch (const std::exception&) {
        used = 0;                 // no digits at all
    }
    if (used > 0 && used == s.size()) {
        std::cout << n * 2 << "\n";
    } else {
        std::cout << "bad\n";
    }
`,
  ),
}
export default solutions
