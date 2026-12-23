import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* The life of an object. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-lif-life': prog`
struct Thing {
  std::string name;
  Thing(std::string n) : name(n) {
    std::cout << name << " on\n";
  }
  ~Thing() {
    std::cout << name << " off\n";
  }
};
int main() {                 // @start
  Thing one("…"), two("…");  // @make
  {
    Thing inner("…");        // @inner
  }                          // @close
  // inner is gone   @gone
}                            // @end,after
`,
    'pl-cpp-lif-copy': prog`
std::vector<int> a = // @start
  {{=a}}; // @start
std::vector<int> b = a;      // @room,copy
b[0] = 99;                   // @change
std::cout << a[0] << " "     // @after
          << b[0];
`,
    'pl-cpp-lif-move': prog`
std::vector<int> a = // @start
  {{=a}}; // @start
std::vector<int> b =         // @take
    std::move(a);            // @allow,empty
std::cout << a.size() << " " // @after
          << b.size();
`,
    'pl-cpp-lif-pass': prog`
using V = std::vector<int>;
void by_copy(V x) {              // @copy
}                                // @copy-end
void by_ref(const V& x) {        // @ref
}
V make() {
  V r = {…};                     // @build
  return r;                      // @return
}
V v = {{=a}};                   // @start
by_copy(v);
by_ref(v);
V w = make();                    // @land
// only by_copy copied   @after
`,
    'pl-cpp-lif-owner': prog`
class Buffer {
  int* data;
public:
  Buffer(int n)
    : data(new int[n]) {}
  ~Buffer() { delete[] data; }  // @second
};
{
  Buffer a(n);                  // @make
  Buffer b = a;                 // @copy
}                               // @first
// who owns the block?   @after
`,
  },
  syntax: {
    destructor: [
      'struct Door {\n    ',
      ['Door()', 'runs when a Door is made'],
      '  { std::cout << "open"; }\n    ',
      ['~Door()', 'runs when it is destroyed; it takes nothing and returns nothing'],
      ' { std::cout << "closed"; }\n};\n\n{\n    ',
      ['Door d;', 'made here'],
      '\n',
      ['}', 'destroyed here, whatever happened in between'],
    ],
    copy: [
      ['Song b = a;', 'a new object: the copy constructor runs'],
      '\n',
      ['b = a;', 'b exists already: copy assignment runs'],
      '\n\n',
      ['Song& c = a;', 'no copy: only a second name for a'],
      '\n',
      ['Song(const Song&) = delete;', 'in the class: nobody may copy a Song'],
    ],
    move: [
      'std::string b = ',
      ['std::move(a)', 'you may take what a has'],
      ';\nv.push_back(std::move(b));\n\n',
      ['Song(Song&& other)', 'the move constructor: takes from other'],
      ' ',
      ['noexcept', 'promises not to fail'],
      ';',
    ],
    params: [
      'void show(',
      ['const Song& s', 'only read it: no copy'],
      ');\nvoid rename(',
      ['Song& s', "change the caller's own song"],
      ');\nvoid keep(',
      ['Song s', 'a copy of its own, or one moved in'],
      ');\n',
      ['Song make();', 'hand back a new one: cheap'],
    ],
    five: [
      ['~Buffer();', 'destructor'],
      '\n',
      ['Buffer(const Buffer& o);', 'copy into a new one'],
      '\n',
      ['Buffer& operator=(const Buffer& o);', 'copy over an old one'],
      '\n',
      ['Buffer(Buffer&& o) noexcept;', 'move into a new one'],
      '\n',
      ['Buffer& operator=(Buffer&& o) noexcept;', 'move over an old one'],
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: prog`
#include <iostream>

struct Noisy {
    char name;
    explicit Noisy(char n) : name(n) { std::cout << "hi " << name << "\n"; }
    ~Noisy() { std::cout << "bye " << name << "\n"; }
};

int main() {
    Noisy a('a');
    Noisy b('b');
    std::cout << "work\n";
}
`,
      out: 'hi a\nhi b\nwork\nbye b\nbye a\n',
    },
    'two-strings': {
      code: prog`
#include <iostream>
#include <string>

int main() {
    std::string a = "tea";
    std::string b = a;
    b += "!";
    std::cout << a << " " << b << "\n";
}
`,
      out: 'tea tea!\n',
    },
    'which-one': {
      code: prog`
#include <iostream>
#include <utility>
#include <vector>

struct Song {
    Song() = default;
    Song(const Song&) { std::cout << "copy\n"; }
    Song(Song&&) noexcept { std::cout << "move\n"; }
};

int main() {
    Song a;
    Song b = a;
    Song c = std::move(b);
    std::vector<Song> list;
    list.push_back(std::move(c));
}
`,
      out: 'copy\nmove\nmove\n',
    },
    'count-copies': {
      code: prog`
#include <iostream>

struct Song {
    static inline int copies = 0;
    Song() = default;
    Song(const Song&) { copies++; }
};

void by_value(Song) {}
void by_reference(const Song&) {}
Song make() {
    Song t;
    return t;
}

int main() {
    Song s;
    by_value(s);
    std::cout << Song::copies << " ";
    Song::copies = 0;
    by_reference(s);
    std::cout << Song::copies << " ";
    by_reference(make());
    std::cout << Song::copies << "\n";
}
`,
      out: '1 0 0\n',
    },
    zero: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

struct Playlist {
    std::string name;
    std::vector<std::string> songs;
};

int main() {
    Playlist a{"morning", {"one", "two"}};
    Playlist b = a;
    b.songs.push_back("three");
    std::cout << a.songs.size() << " " << b.songs.size() << "\n";
}
`,
      out: '2 3\n',
    },
  },
  breaks: {
    'no-name': {
      code: prog`
#include <iostream>

struct Lock {
    explicit Lock(int) { std::cout << "lock\n"; }
    ~Lock() { std::cout << "unlock\n"; }
};

int main() {
    Lock{1};
    std::cout << "work\n";
}
`,
      line: 9,
      kind: 'wrong',
      shows: 'lock\nunlock\nwork\n',
      why: 'Without a name, the object is destroyed at the end of its own line. Give it one, and it lives until the brace.',
      fix: prog`
#include <iostream>

struct Lock {
    explicit Lock(int) { std::cout << "lock\n"; }
    ~Lock() { std::cout << "unlock\n"; }
};

int main() {
    Lock guard{1};
    std::cout << "work\n";
}
`,
      out: 'lock\nwork\nunlock\n',
    },
    deleted: {
      code: prog`
#include <iostream>

class Connection {
public:
    Connection() = default;
    Connection(const Connection&) = delete;
    void show() const { std::cout << "open\n"; }
};

void check(Connection c) {
    c.show();
}

int main() {
    Connection c;
    check(c);
}
`,
      line: [10, 16],
      kind: 'compile',
      shows: 'main.cpp:16:10: error: use of deleted function ‘Connection::Connection(const Connection&)’',
      match: 'use of deleted function ‘Connection::Connection(const Connection&)’',
      why: 'Without &, check wants a copy, and the class forbids copies. A reference is enough to look at it.',
      fix: prog`
#include <iostream>

class Connection {
public:
    Connection() = default;
    Connection(const Connection&) = delete;
    void show() const { std::cout << "open\n"; }
};

void check(const Connection& c) {
    c.show();
}

int main() {
    Connection c;
    check(c);
}
`,
      out: 'open\n',
    },
    'moved-from': {
      code: prog`
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3};
    std::vector<int> b = std::move(a);
    std::cout << a.size() << " " << b.size() << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: '0 3\n',
      why: 'b took everything a had. If you still need a, copy it.',
      fix: prog`
#include <iostream>
#include <utility>
#include <vector>

int main() {
    std::vector<int> a = {1, 2, 3};
    std::vector<int> b = a;
    std::cout << a.size() << " " << b.size() << "\n";
}
`,
      out: '3 3\n',
    },
    lost: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

void add(std::vector<std::string> cart, const std::string& item) {
    cart.push_back(item);
}

int main() {
    std::vector<std::string> cart = {"pen", "cup"};
    add(cart, "key");
    std::cout << cart.size() << "\n";
}
`,
      line: 5,
      kind: 'wrong',
      shows: '2\n',
      why: 'add got a copy, put the key into it, and threw it away. With & it works on the real cart.',
      fix: prog`
#include <iostream>
#include <string>
#include <vector>

void add(std::vector<std::string>& cart, const std::string& item) {
    cart.push_back(item);
}

int main() {
    std::vector<std::string> cart = {"pen", "cup"};
    add(cart, "key");
    std::cout << cart.size() << "\n";
}
`,
      out: '3\n',
    },
    'double-free': {
      code: prog`
#include <iostream>

class Buffer {
public:
    explicit Buffer(int n) : data(new int[n]) { data[0] = 1; }
    ~Buffer() { delete[] data; }
    int first() const { return data[0]; }
private:
    int* data;
};

int main() {
    Buffer a(3);
    Buffer b = a;
    std::cout << b.first() << std::endl;
}
`,
      line: [6, 9, 14],
      kind: 'runtime',
      shows: '1\nfree(): double free detected in tcache 2',
      match: 'double free',
      why: 'a and b hold the same pointer, and both delete it. A vector as the member copies properly, and needs no destructor.',
      fix: prog`
#include <iostream>
#include <vector>

class Buffer {
public:
    explicit Buffer(int n) : data(n) { data[0] = 1; }

    int first() const { return data[0]; }
private:
    std::vector<int> data;
};

int main() {
    Buffer a(3);
    Buffer b = a;
    std::cout << b.first() << std::endl;
}
`,
      out: '1\n',
    },
  },
  arrange: {
    blocks: {
      before: '#include <iostream>\n\nstruct Door {\n    Door() { std::cout << "door open\\n"; }\n    ~Door() { std::cout << "door closed\\n"; }\n};\nstruct Light {\n    Light() { std::cout << "light on\\n"; }\n    ~Light() { std::cout << "light off\\n"; }\n};\n\nint main() {',
      lines: ['    {{Door|Light}} a;', '    {', '        {{Light|Door}} b;', '        std::cout << "read\\n";', '    }', '    std::cout << "walk\\n";'],
      after: '}',
      out: 'door open\nlight on\nread\nlight off\nwalk\ndoor closed\n',
    },
    swap: {
      before: '#include <iostream>\n#include <string>\n#include <utility>\n\nint main() {\n    std::string a = "left", b = "right";',
      lines: ['    std::string spare = std::move({{a|b}});', '    a = std::move({{b|a}});', '    b = std::move({{spare|a}});', '    std::cout << a << " " << b << "\\n";'],
      after: '}',
      out: 'right left\n',
    },
  },
  makes: {
    tags: {
      starter: '#include <iostream>\n#include <string>\n#include <vector>\n\nstruct Tag {\n    // your code here\n};\n\nvoid nest(const std::vector<std::string>& words, size_t i) {\n    if (i == words.size()) return;\n    // open a tag, then nest the next one\n}\n\nint main() {\n    std::vector<std::string> words;\n    for (std::string w; std::cin >> w; ) words.push_back(w);\n    nest(words, 0);\n}\n',
      idiom: 'Whatever has to be closed, unlocked or given back belongs in a destructor. Then nobody can forget it.',
    },
    undo: {
      starter: '#include <iostream>\n#include <string>\n#include <vector>\n\nint main() {\n    std::vector<std::string> list;\n    for (std::string w; std::cin >> w; ) {\n        // your code here\n        list.push_back(w);\n    }\n    for (const std::string& s : list) std::cout << s << " ";\n    std::cout << "\\n";\n}\n',
      idiom: '`list = std::move(saved.back());` then `pop_back()` saves a copy, since that one is thrown away anyway.',
    },
    bag: {
      starter: '#include <iostream>\n#include <string>\n#include <utility>\n#include <vector>\n\nstruct Item {\n    static inline int copies = 0;\n    std::string word;\n    explicit Item(std::string w) : word(std::move(w)) {}\n    Item(const Item& o) : word(o.word) { copies++; }\n    Item(Item&& o) noexcept : word(std::move(o.word)) {}\n};\n\nint main() {\n    std::vector<Item> bag;\n    for (std::string w; std::cin >> w; ) {\n        Item item(w);\n        // put item into the bag, then print the word from the bag\n    }\n    std::cout << "copies: " << Item::copies << "\\n";\n}\n',
      idiom: '`bag.emplace_back(w)` builds the item right inside the vector: no copy and no move.',
    },
    'no-negatives': {
      starter: '#include <iostream>\n#include <vector>\n\n// write fix here\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n\n    int changed = 0;   // call fix here\n\n    for (int x : v) std::cout << x << " ";\n    std::cout << "\\nchanged: " << changed << "\\n";\n}\n',
      idiom: 'A plain & in a parameter tells the reader: this function changes your object. Use const& for everything else.',
    },
    deep: {
      starter: '#include <iostream>\n\nclass Box {\npublic:\n    explicit Box(int x) : p(new int(x)) {}\n    // write the copy constructor and the destructor\n    Box& operator=(const Box&) = delete;\n    int get() const { return *p; }\n    void set(int x) { *p = x; }\nprivate:\n    int* p;\n};\n\nint main() {\n    int x, y;\n    std::cin >> x >> y;\n    Box a(x);\n    Box b = a;\n    std::cout << "b starts with " << b.get() << "\\n";\n    b.set(y);\n    std::cout << a.get() << " " << b.get() << "\\n";\n}\n',
      idiom: 'In real code, make the member a plain int. Then the compiler writes all of this for you.',
    },
  },
}
export default pack
