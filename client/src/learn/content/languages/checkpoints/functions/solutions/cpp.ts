import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const MAIN = 'int main() {\n'
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const energy = prog`
#include <iostream>

int energy(int units) {
    if (units <= 100) return units * 3;
    if (units <= 300) return 300 + (units - 100) * 5;
    return 1300 + (units - 300) * 8;
}

int main() {
    int units;
    std::cin >> units;

    std::cout << "Energy: " << energy(units) << "\n";
}
`
const total = more(
  swap(
    energy,
    ['#include <iostream>\n', '#include <iostream>\n#include <string>\n'],
    [MAIN, `int fixed(const std::string& kind) {
    if (kind == "shop") return 120;
    return 50;
}

${MAIN}`],
    ['int units;\n', 'int units;\n    std::string kind;\n'],
    ['>> units;', '>> units >> kind;'],
  ),
  String.raw`    int total = energy(units) + fixed(kind);
    std::cout << "Fixed: " << fixed(kind) << "\n";
    std::cout << "Total: " << total << "\n";
`,
)
const late = more(
  swap(
    total,
    [MAIN, `int late(int amount, int months) {
    if (months == 0) return amount;
    return late(amount + amount * 2 / 100, months - 1);
}

${MAIN}`],
    ['int units;\n', 'int units, months;\n'],
    ['>> kind;', '>> kind >> months;'],
  ),
  String.raw`    int amount = late(total, months);
    std::cout << "After " << months << " months: " << amount << "\n";
`,
)
const offer = more(
  swap(late, ['#include <iostream>\n', '#include <algorithm>\n#include <iostream>\n'], [MAIN, `int hundred_off(int amount) { return amount - 100; }
int tenth_off(int amount) { return amount - amount / 10; }

int cheaper(int amount, int (*first)(int), int (*second)(int)) {
    return std::min(first(amount), second(amount));
}

${MAIN}`]),
  String.raw`    std::cout << "To pay: " << cheaper(amount, hundred_off, tenth_off) << "\n";
`,
)

const solutions: PackSolutions = {
  energy,
  total,
  late,
  offer,
  tiles: prog`
#include <iostream>

int tile(int a, int b) {
    if (b == 0) return a;
    return tile(b, a % b);
}

int main() {
    int w, h;
    std::cin >> w >> h;

    std::cout << tile(w, h) << "\n";
}
`,
  repair: prog`
#include <iostream>
#include <vector>

void repair(std::vector<int>& xs) {
    for (int i = 1; i < (int)xs.size(); i++) {
        if (xs[i] == -1) xs[i] = xs[i - 1];
    }
}

int main() {
    std::vector<int> readings;
    for (int x; std::cin >> x; ) readings.push_back(x);

    repair(readings);
    for (int x : readings) std::cout << x << " ";
    std::cout << "\n";
}
`,
}
export default solutions
