import { prog } from '../../../prog'
import type { PracticePack } from '../../shape'

const pack: PracticePack = {
  lang: 'cpp',
  tasks: {
    'on-top': {
      starter: prog`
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

    // your code here
    std::cout << "new: " << fresh << "\n";

    // This part prints the file, with line numbers.
    std::ifstream f("news.txt");
    int number = 0;
    for (std::string line; std::getline(f, line); ) std::cout << ++number << " " << line << "\n";
}
`,
      idiom: 'The extra braces close the file: at their end, `f` is gone, and everything is written.',
    },
    settings: {
      starter: prog`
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
    // your code here
    std::cout << value << "\n";
}
`,
      idiom: 'To look up many names, read the file once into a `std::map`. A later line then replaces an older one.',
    },
    unpaid: {
      starter: prog`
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

    // your code here
}
`,
      idiom: 'Reading one file into a set and walking through the other means that each is read only once.',
    },
    chat: {
      starter: prog`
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
    // your code here
    std::cout << best << " " << most << "\n";
}
`,
      idiom: 'A file can be larger than the memory. Line by line, this program needs room for one line only.',
    },
  },
}
export default pack
