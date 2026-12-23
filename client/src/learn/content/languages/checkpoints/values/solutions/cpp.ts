import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'
import { swap } from '../../../swap'

const read = prog`
#include <iostream>
#include <string>

int main() {
    std::string place;
    int bill, people;
    std::getline(std::cin, place);
    std::cin >> bill >> people;

    std::cout << place << ": " << bill << " rupees for " << people << " people\n";
}
`
/** More lines at the end of `main`. */
const more = (code: string, lines: string) => code.replace(/}\n$/, () => lines + '}\n')
const share = more(read, String.raw`    std::cout << "Each: " << bill / people << ", left over: " << bill % people << "\n";
`)
const tip = more(
  swap(share, ['#include <iostream>', '#include <iomanip>\n#include <iostream>'], ['int bill, people;', 'int bill, people, percent;'], ['bill >> people;', 'bill >> people >> percent;']),
  String.raw`
    double tip = bill * percent / 100.0;
    std::cout << std::fixed << std::setprecision(2);
    std::cout << "With tip: " << bill + tip << "\n";
`,
)
const tidy = more(tip, String.raw`    std::cout << "Tip " << std::setw(10) << tip << "\n";
    std::cout << "Each" << std::setw(10) << (bill + tip) / people << "\n";
`)

const solutions: PackSolutions = {
  read,
  share,
  tip,
  tidy,
  notes: prog`
#include <iostream>

int main() {
    int amount;
    std::cin >> amount;

    int n500 = amount / 500;
    amount %= 500;
    int n100 = amount / 100;
    amount %= 100;
    std::cout << n500 << " " << n100 << " " << amount / 10 << " " << amount % 10 << "\n";
}
`,
  secret: prog`
#include <iostream>

int main() {
    char letter;
    int k;
    std::cin >> letter >> k;

    int place = letter - 'A';
    place = (place + k) % 26;
    std::cout << char('A' + place) << "\n";
}
`,
}
export default solutions
