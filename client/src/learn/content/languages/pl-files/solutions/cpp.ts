import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  save: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    int count;
    std::cin >> count;
    {
        std::ofstream f("list.txt");
        for (int i = 0; i < count; i++) {
            std::string word;
            std::cin >> word;
            f << word << "\n";
        }
    }

    std::ifstream f("list.txt");
    std::string line;
    int number = 0;
    while (std::getline(f, line)) {
        number++;
        std::cout << number << " " << line << "\n";
    }
}
`,
  total: prog`
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>

int main() {
    std::ofstream("prices.txt") << std::cin.rdbuf();

    int items = 0, total = 0;
    std::ifstream f("prices.txt");
    std::string line;
    while (std::getline(f, line)) {
        if (line.empty()) continue;
        std::istringstream parts(line);
        std::string name;
        int price;
        parts >> name >> price;
        items++;
        total += price;
    }
    std::cout << items << " " << total << "\n";
}
`,
  sum: prog`
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

void close(std::ifstream& f) {
    f.close();
    std::cout << "closed\n";
}

int total_of(std::ifstream& f) {
    int total = 0;
    std::string line;
    while (std::getline(f, line)) total += std::stoi(line);
    return total;
}

int main() {
    std::ofstream("marks.txt") << std::cin.rdbuf();

    std::ifstream f("marks.txt");
    try {
        int total = total_of(f);
        std::cout << total << "\n";
    } catch (const std::invalid_argument&) {
        std::cout << "bad line\n";
    }
    close(f);
}
`,
  best: prog`
#include <cstdio>
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::string old;            // "none", or what best.txt holds
    int score;
    std::cin >> old >> score;
    if (old == "none") std::remove("best.txt");
    else std::ofstream("best.txt") << old << "\n";

    int best = -1;              // lower than any score
    {
        std::ifstream f("best.txt");
        if (f) f >> best;
    }
    if (score > best) std::ofstream("best.txt") << score << "\n";

    std::ifstream f("best.txt");
    if (f) std::cout << f.rdbuf();
    else std::cout << "no file\n";
}
`,
}
export default solutions
