import type { PackSolutions } from '../../../pack'
import { prog } from '../../../prog'

const solutions: PackSolutions = {
  'on-top': prog`
#include <fstream>
#include <iostream>
#include <string>
#include <vector>

int main() {
    // This part reads the new message, and puts the rest into news.txt.
    std::string fresh;
    std::getline(std::cin, fresh);
    {
        std::ofstream f("news.txt");
        for (std::string line; std::getline(std::cin, line); ) f << line << "\n";
    }

    std::vector<std::string> old;
    {
        std::ifstream f("news.txt");
        for (std::string line; std::getline(f, line); ) {
            old.push_back(line);
        }
    }
    {
        std::ofstream f("news.txt");
        f << fresh << "\n";
        for (const std::string &line : old) {
            f << line << "\n";
        }
    }

    // This part prints the file, with line numbers.
    std::ifstream f("news.txt");
    int number = 0;
    for (std::string line; std::getline(f, line); ) std::cout << ++number << " " << line << "\n";
}
`,
  settings: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    // This part reads the name, and puts the rest into settings.txt.
    std::string name;
    std::getline(std::cin, name);
    {
        std::ofstream f("settings.txt");
        for (std::string line; std::getline(std::cin, line); ) f << line << "\n";
    }

    std::string value = "not set";
    std::ifstream f("settings.txt");
    for (std::string line; std::getline(f, line); ) {
        if (line.starts_with(name + "=")) {
            value = line.substr(name.size() + 1);
        }
    }
    std::cout << value << "\n";
}
`,
  unpaid: prog`
#include <fstream>
#include <iostream>
#include <set>
#include <sstream>
#include <string>

// This part puts the words of one input line into a file, one on each line.
void save(const std::string &path) {
    std::string line;
    std::getline(std::cin, line);
    std::istringstream words(line);
    std::ofstream f(path);
    for (std::string word; words >> word; ) f << word << "\n";
}

int main() {
    save("class.txt");
    save("paid.txt");

    std::set<std::string> paid;
    std::ifstream done("paid.txt");
    for (std::string name; done >> name; ) {
        paid.insert(name);
    }

    int missing = 0;
    std::ifstream everyone("class.txt");
    for (std::string name; everyone >> name; ) {
        if (!paid.contains(name)) {
            std::cout << name << "\n";
            missing++;
        }
    }
    if (missing == 0) {
        std::cout << "all paid\n";
    }
}
`,
  chat: prog`
#include <cstddef>
#include <fstream>
#include <iostream>
#include <string>

int main() {
    // This part puts the input into chat.txt.
    {
        std::ofstream f("chat.txt");
        for (std::string line; std::getline(std::cin, line); ) f << line << "\n";
    }

    std::string best = "nobody";
    int most = 0;
    std::string name;
    int count = 0;
    std::ifstream f("chat.txt");
    for (std::string line; std::getline(f, line); ) {
        std::size_t colon = line.find(": ");
        if (colon != std::string::npos) {
            name = line.substr(0, colon);
            count = 0;
        }
        count++;
        if (count > most) {
            most = count;
            best = name;
        }
    }
    std::cout << best << " " << most << "\n";
}
`,
}
export default solutions
