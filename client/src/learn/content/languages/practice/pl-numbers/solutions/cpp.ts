import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  clock: prog`
#include <iostream>

int main() {
    // This part reads hour and passed.
    int hour, passed;
    std::cin >> hour >> passed;

    std::cout << (hour + passed) % 24 << "\n";
}
`,
  sale: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads price and percent.
    double price, percent;
    std::cin >> price >> percent;

    std::cout << std::fixed << std::setprecision(2) << price * (100 - percent) / 100 << "\n";
}
`,
  speed: prog`
#include <iomanip>
#include <iostream>

int main() {
    // This part reads km, hours and minutes.
    int km, hours, minutes;
    std::cin >> km >> hours >> minutes;

    double time = hours + minutes / 60.0;
    std::cout << std::fixed << std::setprecision(1) << km / time << "\n";
}
`,
  'night-train': prog`
#include <iostream>

int main() {
    // This part reads h1, m1, h2 and m2.
    int h1, m1, h2, m2;
    std::cin >> h1 >> m1 >> h2 >> m2;

    int start = h1 * 60 + m1;
    int end = h2 * 60 + m2;
    int minutes = (end - start + 1440) % 1440;
    std::cout << minutes / 60 << " " << minutes % 60 << "\n";
}
`,
}
export default solutions
