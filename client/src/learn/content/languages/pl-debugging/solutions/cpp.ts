import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  message: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}, {"Meena", 91}};

const Student* find(const std::string& name) {
    for (const Student& s : students)
        if (s.name == name) return &s;
    return nullptr;
}

int main() {
    int n;
    std::string name;
    std::cin >> n;
    while (n-- > 0 && std::cin >> name) {
        const Student* s = find(name);
        if (s == nullptr) std::cout << "unknown\n";
        else std::cout << s->mark << "\n";
    }
}
`,
  repeat: prog`
#include <iostream>
#include <vector>

int smallest(const std::vector<int>& xs) {
    int best = xs[0];
    for (int x : xs) {
        if (x < best) best = x;
    }
    return best;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> xs(n);
    for (int& x : xs) std::cin >> x;
    std::cout << smallest(xs) << "\n";
}
`,
  look: prog`
#include <iostream>
#include <vector>

int streak(const std::vector<int>& marks) {
    int run = 0;
    int best = 0;
    for (int m : marks) {
        if (m >= 40) {
            run++;
            if (run > best) best = run;
        } else {
            run = 0;
        }
    }
    return best;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<int> marks(n);
    for (int& m : marks) std::cin >> m;
    std::cout << streak(marks) << "\n";
}
`,
  halve: prog`
#include <iostream>

int subtotal(int count, int price) {
    return count * price;
}

int discount(int amount) {
    if (amount >= 100) return amount - amount / 10;
    return amount;
}

int delivery(int amount) {
    if (amount >= 200) return amount;
    return amount + 20;
}

int main() {
    int count, price;
    std::cin >> count >> price;
    std::cout << delivery(discount(subtotal(count, price))) << "\n";
}
`,
  tests: prog`
#include <iostream>

int price(int age) {
    if (age < 5) return 0;
    if (age < 18) return 50;
    if (age < 65) return 100;
    return 70;
}

int main() {
    int age;
    std::cin >> age;
    std::cout << price(age) << "\n";
}
`,
}
export default solutions
