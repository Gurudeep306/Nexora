import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  bus: prog`
#include <iostream>

int main() {
    // This part reads people, off and on.
    int people, off, on;
    std::cin >> people >> off >> on;

    people = people - off;
    std::cout << people << "\n";
    people = people + on;
    std::cout << people << "\n";
}
`,
  delivery: prog`
#include <iostream>

int main() {
    // This part reads price.
    int price;
    std::cin >> price;

    const int delivery = 40;
    int one = price + delivery;
    std::cout << one << "\n";
    std::cout << one + one << "\n";
}
`,
  six: prog`
#include <iostream>

int main() {
    // This part reads runs and wickets.
    int runs, wickets;
    std::cin >> runs >> wickets;

    std::cout << "Before:\t" << runs << "/" << wickets << "\n";
    runs = runs + 6;
    std::cout << "After:\t" << runs << "/" << wickets << "\n";
}
`,
  'last-two': prog`
#include <iostream>

int main() {
    // This part reads a and b.
    int a, b;
    std::cin >> a >> b;

    int sum = a + b;
    std::cout << sum << "\n";
    a = b;
    b = sum;
    sum = a + b;
    std::cout << sum << "\n";
    a = b;
    b = sum;
    sum = a + b;
    std::cout << sum << "\n";
}
`,
}
export default solutions
