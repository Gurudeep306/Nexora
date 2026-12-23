import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* RAII and smart pointers. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-rai-scope': prog`
void work(int n) {
  int* p = new int[2];       // @plain
  auto u = std::make_unique
           <int[]>(2);       // @unique
  if (n == 0) return;        // @return,!end,!throw
  if (n < 0) throw n;        // @throw,!end,!return
  delete[] p;                // @end,!return,!throw
}                            // @free
work({=n});                  // @start
// what is left?   @after
`,
    'pl-cpp-rai-unique': prog`
using Ptr = std::unique_ptr<int>;
void take(Ptr p) {
  std::cout << *p;           // @use
}                            // @end
auto a =
  std::make_unique<int>({=x}); // @make
// auto b = a;  refused   @copy
auto b = std::move(a);       // @move
take(std::move(b));          // @pass
// a and b are empty   @after
`,
    'pl-cpp-rai-shared': prog`
auto a = std::make_shared
         <Song>("Hum");      // @make
{
  std::vector copies({=n}, a); // @copy
  a.reset();                 // @reset
}                            // @less,zero
// the song is gone   @after
`,
    'pl-cpp-rai-ring': prog`
struct Node {
  Owner next; // counts
  std::{=w}_ptr<Node> prev;
};
{
  Owner a = new_node();      // @make
  Owner b = new_node();      // @make
  a->next = b;               // @next
  b->prev = a;               // @prev
}                            // @end,free
// after the block   @after
`,
  },
  syntax: {
    guard: [
      'class File {\n    std::FILE* f;\npublic:\n    ',
      ['File(const char* name)', 'the constructor takes it'],
      ' : f(std::fopen(name, "r")) {}\n    ',
      ['~File()', 'the destructor gives it back, on every way out'],
      ' { if (f) std::fclose(f); }\n    ',
      ['File(const File&) = delete;', 'no copies: two would close it twice'],
      '\n};',
    ],
    unique: [
      'auto p = ',
      ['std::make_unique<Toy>("car")', 'makes a Toy and its owner'],
      ';\n',
      ['p->name', 'use it like a pointer'],
      ';\nif (',
      ['p', 'does it hold something?'],
      ') show(',
      ['*p', 'lend the object, keep the ownership'],
      ');\nauto q = ',
      ['std::move(p)', 'hand it on: p is empty now'],
      ';\n',
      ['q.reset()', 'delete it now, not at the brace'],
      ';',
    ],
    shared: [
      'auto a = ',
      ['std::make_shared<Song>("Hum")', 'the song and its count, in one block'],
      ';\n',
      ['auto b = a;', 'one more owner, the same song'],
      '\n',
      ['a.use_count()', 'how many owners: 2'],
      ';\n',
      ['a.reset()', 'a lets go; the song goes only with the last owner'],
      ';',
    ],
    weak: [
      ['std::weak_ptr<int> w = p;', 'watches the object of p, and does not own it'],
      '\n\nif (',
      ['auto q = w.lock()', 'a shared_ptr, or an empty one if it is gone'],
      ') {\n    std::cout << ',
      ['*q', 'safe: q owns it while you use it'],
      ';\n}\n',
      ['w.expired()', 'only asks; it may be gone a moment later'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    throw: {
      code: prog`
#include <iostream>
#include <stdexcept>

struct Door {
    ~Door() { std::cout << "closed\n"; }
};

void open_door() {
    Door d;
    throw std::runtime_error("no key");
}

int main() {
    try {
        open_door();
    } catch (const std::exception& e) {
        std::cout << "caught\n";
    }
}
`,
      out: 'closed\ncaught\n',
    },
    replace: {
      code: prog`
#include <iostream>
#include <memory>
#include <string>

struct Toy {
    std::string name;
    explicit Toy(std::string n) : name(n) {}
    ~Toy() { std::cout << "bye " << name << "\n"; }
};

int main() {
    auto p = std::make_unique<Toy>("car");
    p = std::make_unique<Toy>("ball");
    std::cout << "end\n";
}
`,
      out: 'bye car\nend\nbye ball\n',
    },
    counting: {
      code: prog`
#include <iostream>
#include <memory>

int main() {
    auto a = std::make_shared<int>(7);
    {
        auto b = a;
        std::cout << a.use_count() << " ";
    }
    std::cout << a.use_count() << "\n";
}
`,
      out: '2 1\n',
    },
    gone: {
      code: prog`
#include <iostream>
#include <memory>

void look(const std::weak_ptr<int>& w) {
    if (auto p = w.lock()) std::cout << *p << "\n";
    else std::cout << "gone\n";
}

int main() {
    auto p = std::make_shared<int>(42);
    std::weak_ptr<int> w = p;
    look(w);
    p.reset();
    look(w);
}
`,
      out: '42\ngone\n',
    },
  },
  breaks: {
    'count-open': {
      code: prog`
#include <iostream>

int open_files = 0;

void read(int size) {
    open_files++;
    if (size == 0) return;
    std::cout << "read " << size << "\n";
    open_files--;
}

int main() {
    read(5);
    read(0);
    std::cout << open_files << " open\n";
}
`,
      line: [7, 9, 6],
      kind: 'wrong',
      shows: 'read 5\n1 open\n',
      why: 'The early return jumps over the last line. In a destructor, the giving back cannot be skipped.',
      fix: prog`
#include <iostream>

int open_files = 0;

struct File {
    File() { open_files++; }
    ~File() { open_files--; }
};

void read(int size) {
    File f;
    if (size == 0) return;
    std::cout << "read " << size << "\n";
}

int main() {
    read(5);
    read(0);
    std::cout << open_files << " open\n";
}
`,
      out: 'read 5\n0 open\n',
    },
    'pass-on': {
      code: prog`
#include <iostream>
#include <memory>
#include <string>

void give(std::unique_ptr<std::string> toy) {
    std::cout << "got a " << *toy << "\n";
}

int main() {
    auto toy = std::make_unique<std::string>("car");
    give(toy);
}
`,
      line: 11,
      kind: 'compile',
      shows: 'main.cpp:11:9: error: use of deleted function ‘std::unique_ptr<_Tp, _Dp>::unique_ptr(const std::unique_ptr<_Tp, _Dp>&) [with _Tp = std::__cxx11::basic_string<char>; _Dp = std::default_delete<std::__cxx11::basic_string<char> >]’',
      match: 'use of deleted function',
      why: 'The parameter is a new unique_ptr, and this call tries to copy. There can be only one owner, so say that you give it away.',
      fix: prog`
#include <iostream>
#include <memory>
#include <string>

void give(std::unique_ptr<std::string> toy) {
    std::cout << "got a " << *toy << "\n";
}

int main() {
    auto toy = std::make_unique<std::string>("car");
    give(std::move(toy));
}
`,
      out: 'got a car\n',
    },
    'same-score': {
      code: prog`
#include <iostream>
#include <memory>

int main() {
    auto asha = std::make_shared<int>(0);
    auto ravi = std::make_shared<int>(*asha);
    *ravi += 5;
    std::cout << *asha << " " << *ravi << "\n";
}
`,
      line: 6,
      kind: 'wrong',
      shows: '0 5\n',
      why: 'The star reads the number, and make_shared puts it into a new one. To share, copy the pointer itself.',
      fix: prog`
#include <iostream>
#include <memory>

int main() {
    auto asha = std::make_shared<int>(0);
    auto ravi = asha;
    *ravi += 5;
    std::cout << *asha << " " << *ravi << "\n";
}
`,
      out: '5 5\n',
    },
    friends: {
      code: prog`
#include <iostream>
#include <memory>

struct Person {
    std::shared_ptr<Person> best_friend;
    ~Person() { std::cout << "bye\n"; }
};

int main() {
    auto asha = std::make_shared<Person>();
    auto ravi = std::make_shared<Person>();
    asha->best_friend = ravi;
    ravi->best_friend = asha;
    std::cout << "end\n";
}
`,
      line: [5, 13, 12],
      kind: 'wrong',
      shows: 'end\n',
      why: 'Each keeps the other alive, so neither count reaches 0. A friend is not an owner: watch with a weak_ptr.',
      fix: prog`
#include <iostream>
#include <memory>

struct Person {
    std::weak_ptr<Person> best_friend;
    ~Person() { std::cout << "bye\n"; }
};

int main() {
    auto asha = std::make_shared<Person>();
    auto ravi = std::make_shared<Person>();
    asha->best_friend = ravi;
    ravi->best_friend = asha;
    std::cout << "end\n";
}
`,
      out: 'end\nbye\nbye\n',
    },
  },
  arrange: {
    lamp: {
      before: '#include <iostream>\n\nstruct Lamp {\n    Lamp() { std::cout << "on "; }\n    ~Lamp() { std::cout << "off "; }\n};\n\nint main() {',
      lines: ['    {', '        {{Lamp lamp|Lamp()}};', '        std::cout << "work ";', '    }', '    std::cout << "done\\n";'],
      after: '}',
      out: 'on work off done\n',
    },
    look: {
      before: '#include <iostream>\n#include <memory>\n\nvoid show(const std::weak_ptr<int>& w) {',
      lines: ['    if (auto p = w.{{lock|expired}}())', '        std::cout << {{*p|p}};', '    else', '        std::cout << "gone";', '    std::cout << "\\n";'],
      after: '}\n\nint main() {\n    auto n = std::make_shared<int>(7);\n    std::weak_ptr<int> w = n;\n    show(w);\n    n.reset();\n    show(w);\n}',
      out: '7\ngone\n',
    },
  },
  makes: {
    tags: {
      starter: '#include <iostream>\n#include <string>\n#include <vector>\n\nclass Tag {\n    // your code here\npublic:\n    explicit Tag(const std::string&) {}\n};\n\nvoid nest(const std::vector<std::string>& names, size_t i) {\n    if (i == names.size()) {\n        std::cout << "text";\n        return;\n    }\n    Tag t(names[i]);\n    nest(names, i + 1);\n}\n\nint main() {\n    std::vector<std::string> names;\n    for (std::string s; std::cin >> s; ) names.push_back(s);\n    nest(names, 0);\n    std::cout << "\\n";\n}\n',
      idiom: 'Add `Tag(const Tag&) = delete;`: a copy would close the same tag twice.',
    },
    tree: {
      starter: '#include <iostream>\n#include <memory>\n\nstruct Node {\n    int value;\n    std::unique_ptr<Node> left, right;\n    explicit Node(int v) : value(v) {}\n};\n\nvoid insert(std::unique_ptr<Node>& place, int x) {\n    // put x in the right place\n    if (!place && x < 0) return;\n}\n\nvoid print(const std::unique_ptr<Node>& n) {\n    if (!n) return;\n    print(n->left);\n    std::cout << n->value << " ";\n    print(n->right);\n}\n\nint main() {\n    std::unique_ptr<Node> root;\n    for (int x; std::cin >> x; ) insert(root, x);\n    print(root);\n    std::cout << "\\n";\n}\n',
      idiom: 'Members that own by `unique_ptr` need no destructor. For a real sorted set, use `std::set`.',
    },
    names: {
      starter: '#include <iostream>\n#include <map>\n#include <memory>\n#include <string>\n\nint main() {\n    std::map<std::string, std::shared_ptr<int>> numbers;\n    std::string what, name, other;\n    while (std::cin >> what >> name) {\n        int n = 0;\n        if (what == "new" || what == "add") std::cin >> n;\n        if (what == "same") std::cin >> other;\n        // your code here\n    }\n}\n',
      idiom: 'use_count is good for learning and for tests. A program should not decide by it.',
    },
    folders: {
      starter: '#include <iostream>\n#include <memory>\n#include <string>\n\nstruct Folder {\n    static inline int alive = 0;\n    std::string name;\n    std::shared_ptr<Folder> inside;\n    // the parent goes here\n    explicit Folder(std::string n) : name(n) { alive++; }\n    ~Folder() { alive--; }\n    std::string path() const {\n        // the path of the parent, a slash, and the name\n        return name;\n    }\n};\n\nint main() {\n    {\n        std::shared_ptr<Folder> top, last;\n        for (std::string s; std::cin >> s; ) {\n            auto f = std::make_shared<Folder>(s);\n            if (!top) top = f;\n            else last->inside = f;    // and tell f its parent\n            last = f;\n        }\n        if (last) std::cout << last->path() << "\\n";\n    }\n    std::cout << Folder::alive << " left\\n";\n}\n',
      idiom: 'Where the parent surely outlives the child, a plain `Folder* parent` does the same and costs less.',
    },
  },
}
export default pack
