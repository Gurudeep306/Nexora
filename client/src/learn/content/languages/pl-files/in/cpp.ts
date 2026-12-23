import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-file-write': prog`
// list.txt holds old text       // @start
std::ofstream f("list.txt");     // @open
for (const auto& word : words)
    f << word << "\n";           // @put
f.close();                       // @close
// the end                       // @done`,
    'pl-file-lines': prog`
std::ifstream f("prices.txt");
int total = 0;                   // @start
std::string line;
while (std::getline(f, line))    // @end
    total += std::stoi(line);    // @read
std::cout << total;              // @done`,
    'pl-file-close': prog`
try {
    std::ifstream f(name);       // @open
    std::string line;
    while (std::getline(f, line))
        check(line);             // @read,fail
    std::cout << "all read";     // @done
}                                // @close
catch (const bad_line&) {
    std::cout << "bad line";     // @tell
}`,
    'pl-file-missing': prog`
std::string best;                // @start
std::ifstream f(name);           // @look
if (f)
    f >> best;                   // @found
else                             // @fail
    best = "0";                  // @plan
std::cout << best;               // @done`,
  },
  syntax: {
    write: [
      '{\n    ',
      ['std::ofstream', 'a file to write to: starts from empty'],
      ' ',
      ['f("list.txt");', 'f is the open file'],
      '\n    ',
      ['f <<', 'works like cout'],
      ' "tea',
      ['\\n', 'ends the line'],
      '";\n',
      ['}', 'the file is closed here'],
    ],
    lines: [
      ['std::ifstream', 'a file to read from'],
      ' f("prices.txt");\nstd::string ',
      ['line', 'a text, without its newline'],
      ';\n',
      ['while (std::getline(f, line))', 'reads a line; false at the end'],
      ' {\n    std::cout << line << "\\n";\n}',
    ],
    close: [
      ['{', 'a block begins'],
      '\n    std::ifstream ',
      ['f("marks.txt");', 'opened, and f looks after it'],
      '\n    ',
      ['work(f);', 'may throw; the file is closed anyway'],
      '\n',
      ['}', 'f ends here, and closes its file'],
    ],
    missing: [
      'int best = 0;\nstd::ifstream f("best.txt");\n',
      ['if (f)', 'true if the file could be opened'],
      ' {\n    ',
      ['f >> best;', 'only now is there something to read'],
      '\n} ',
      ['// else:', 'no exception tells you: you have to look'],
      ' best stays 0',
    ],
  },
  bridge: {
    write: {
      code: prog`
std::ofstream f("list.txt");
f << "tea\n";`,
      rows: {
        write: { code: 'std::ofstream f(name);', look: 'ofstream' },
        add: { code: 'std::ofstream f(name, std::ios::app);', look: 'ios::app' },
        all: { code: 'text << f.rdbuf();', look: 'rdbuf', note: 'text is a `std::stringstream`.' },
      },
    },
    lines: {
      code: prog`
std::string line;
while (std::getline(f, line)) {
    std::cout << line << "\n";
}`,
      rows: {
        loop: { code: 'while (std::getline(f, line))', look: 'while read' },
        mark: { code: 'cut off by getline', look: 'cut off' },
        stop: { code: 'getline is false', look: 'false' },
      },
    },
    close: {
      code: prog`
{
    std::ifstream f("list.txt");
    use(f);
}`,
      rows: {
        how: { code: 'write nothing', look: 'nothing' },
        when: { code: 'at the end of the block', look: 'block' },
        forget: { code: 'can’t happen', look: 'can’t happen', note: 'But a file you read must be closed before: end its block first.' },
      },
    },
    missing: {
      code: prog`
std::ifstream f("best.txt");
if (!f) {
    std::cout << "no such file\n";
}`,
      rows: {
        says: { code: 'f is false', look: 'a failed state', note: 'Quiet: every read after that does nothing.' },
        only: { code: 'errno == ENOENT', look: 'by its code' },
        ask: { code: 'std::filesystem::exists(name)', look: 'exists' },
      },
    },
  },
  labs: {
    write: {
      code: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    {
        std::ofstream f("list.txt");
        f << "tea\n" << "milk\n";
    }
    {
        std::ofstream f("list.txt");
        f << "rice\n";
    }
    std::ifstream f("list.txt");
    std::string line;
    while (std::getline(f, line)) std::cout << line << "\n";
}
`,
      out: 'rice\n',
    },
    lines: {
      code: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    {
        std::ofstream f("list.txt");
        f << "tea\n\nmilk\n";
    }
    int count = 0;
    std::ifstream f("list.txt");
    std::string line;
    while (std::getline(f, line)) {
        count++;
        std::cout << count << " " << line << "\n";
    }
    std::cout << count << " lines\n";
}
`,
      out: '1 tea\n2 \n3 milk\n3 lines\n',
    },
    close: {
      code: prog`
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

struct File {
    std::ifstream in;
    ~File() { std::cout << "closed\n"; }    // runs when a File ends
};

void read_marks() {
    File f{std::ifstream("marks.txt")};
    std::string line;
    while (std::getline(f.in, line)) {
        int n = std::stoi(line);
        std::cout << n << "\n";
    }
}

int main() {
    std::ofstream("marks.txt") << "80\nx\n";
    try {
        read_marks();
    } catch (const std::invalid_argument&) {
        std::cout << "bad line\n";
    }
}
`,
      out: '80\nclosed\nbad line\n',
    },
    missing: {
      code: prog`
#include <cstdio>
#include <fstream>
#include <iostream>

void visit() {
    int n = 0;
    {
        std::ifstream f("visits.txt");
        if (f) f >> n;              // not there: n stays 0
    }
    n++;
    std::ofstream("visits.txt") << n;
    std::cout << "visit " << n << "\n";
}

int main() {
    std::remove("visits.txt");      // so that this is the first run
    visit();
    visit();
}
`,
      out: 'visit 1\nvisit 2\n',
    },
  },
  breaks: {
    write: {
      code: prog`
#include <fstream>
#include <iostream>

int main() {
    {
        std::ofstream f("list.txt");
        f << "tea\n";
    }
    {
        std::ofstream f("list.txt");
        f << "milk\n";
    }
    std::cout << std::ifstream("list.txt").rdbuf();
}
`,
      kind: 'wrong',
      line: 10,
      shows: 'milk\n',
      why: 'The second ofstream empties the file again, and tea is gone. To add at the end, open it with `std::ios::app`.',
      fix: prog`
#include <fstream>
#include <iostream>

int main() {
    {
        std::ofstream f("list.txt");
        f << "tea\n";
    }
    {
        std::ofstream f("list.txt", std::ios::app);
        f << "milk\n";
    }
    std::cout << std::ifstream("list.txt").rdbuf();
}
`,
      out: 'tea\nmilk\n',
    },
    lines: {
      code: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ofstream("list.txt") << "tea\nmilk\ntea\n";

    int lines = 0, tea = 0;
    std::ifstream f("list.txt");
    std::string line;
    while (!f.eof()) {
        std::getline(f, line);
        lines++;
        if (line == "tea") tea++;
    }
    std::cout << lines << " lines, " << tea << " tea\n";
}
`,
      kind: 'wrong',
      line: [11, 12],
      shows: '4 lines, 2 tea\n',
      why: '`eof` only turns true after a read has failed. So the loop runs once too often, with an empty line that is not there.',
      fix: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ofstream("list.txt") << "tea\nmilk\ntea\n";

    int lines = 0, tea = 0;
    std::ifstream f("list.txt");
    std::string line;
    while (std::getline(f, line)) {
        lines++;
        if (line == "tea") tea++;
    }
    std::cout << lines << " lines, " << tea << " tea\n";
}
`,
      out: '3 lines, 2 tea\n',
    },
    close: {
      code: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::ofstream out("list.txt");
    out << "tea\n";
    out << "milk\n";

    int count = 0;
    std::ifstream in("list.txt");
    std::string line;
    while (std::getline(in, line)) count++;
    std::cout << count << " lines\n";
}
`,
      kind: 'wrong',
      line: [8, 6, 7],
      shows: '0 lines\n',
      why: 'out lives until the end of main, so the file is still open. Both words wait in memory, and the file on the disk is empty.',
      fix: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    {
        std::ofstream out("list.txt");
        out << "tea\n";
        out << "milk\n";
    }

    int count = 0;
    std::ifstream in("list.txt");
    std::string line;
    while (std::getline(in, line)) count++;
    std::cout << count << " lines\n";
}
`,
      out: '2 lines\n',
    },
    missing: {
      code: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::string best;
    std::ifstream f("best.txt");
    f >> best;
    std::cout << "best: " << best << "\n";
}
`,
      kind: 'wrong',
      line: [8, 7],
      shows: 'best: \n',
      why: 'The open failed, and nobody said so. `f >> best` then does nothing at all. Ask `if (f)` before you read.',
      fix: prog`
#include <fstream>
#include <iostream>
#include <string>

int main() {
    std::string best = "0";
    std::ifstream f("best.txt");
    if (f) f >> best;
    std::cout << "best: " << best << "\n";
}
`,
      out: 'best: 0\n',
    },
  },
  arrange: {
    add: {
      before: prog`
#include <fstream>
#include <iostream>

int main() {
    std::ofstream("list.txt") << "old\n";
`,
      lines: [
        '    std::ofstream f("list.txt"{{|, std::ios::app}});',
        '    f << "tea\\n";',
        '    f.close();',
        '    f.open("list.txt"{{, std::ios::app|}});',
        '    f << "milk\\n";',
        '    f.close();',
      ],
      after: prog`

    std::cout << std::ifstream("list.txt").rdbuf();
}
`,
      out: 'tea\nmilk\n',
    },
    safe: {
      before: prog`
#include <fstream>
#include <iostream>
#include <stdexcept>
#include <string>

struct File {
    std::ifstream in{"mark.txt"};
    ~File() { std::cout << "closed\n"; }
};

int main() {
    for (std::string text : {"7", "x"}) {
        std::ofstream("mark.txt") << text;
        text = "";
`,
      lines: [
        '        try {',
        '            File f;',
        '            f.in >> text;',
        '            std::cout << {{std::stoi(text)|text.size()}} << "\\n";',
        '        } catch (const {{std::invalid_argument|std::out_of_range}}&) {',
        '            std::cout << "no number\\n";',
      ],
      after: '        }\n    }\n}\n',
      out: '7\nclosed\nclosed\nno number\n',
    },
  },
  makes: {
    save: {
      idiom: 'Put the ofstream in a block of its own; its end closes the file.',
      starter: prog`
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
            // write the word, on a line of its own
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
    },
    total: {
      idiom: '`while (f >> name >> price)` would skip the empty lines by itself.',
      starter: prog`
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
        // an empty line, or an item such as "tea 20";
        // std::istringstream(line) lets you read it with >>
        items += (int)line.size();
    }
    std::cout << items << " " << total << "\n";
}
`,
    },
    sum: {
      idiom: 'Better still: a variable whose destructor closes. An ifstream is one.',
      starter: prog`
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
    // what if total_of fails?
    int total = total_of(f);
    std::cout << total << "\n";
    close(f);
}
`,
    },
    best: {
      idiom: 'Look with `if (f)` before the first read. Nobody else tells you.',
      starter: prog`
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

    // read best.txt if it exists, and save score if it is better


    std::ifstream f("best.txt");
    if (f) std::cout << f.rdbuf();
    else std::cout << "no file\n";
}
`,
    },
  },
}
export default pack
