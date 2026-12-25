import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Classes and objects. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-cla-this': prog`
struct Account {
  std::string owner;
  int balance;
  void add(int amount) {
    balance += amount;     // @body
  }
};
Account a{"Asha", 100};    // @make
Account b{"Ravi", 100};    // @make
a.add(x);                  // @call-a
b.add(y);                  // @call-b
std::cout << a.balance     // @after
          << " " << b.balance;
`,
    'pl-cpp-cla-build': prog`
class Timer {
  int min;
  int sec;
public:
  Timer(int total)           // @memory
      : min(total / 60),     // @min
        sec(total % 60) {    // @sec
  }                          // @body
};
Timer t(n);                  // @start,after
`,
    'pl-cpp-cla-guard': prog`
class Wallet {
  int balance = 100;
public:
  bool take(int amount) {
    if (amount < 0 ||        // @check
        amount > balance)    // @check
      return false;          // @refuse
    balance -= amount;       // @take
    return true;
  }
  int get() const {…}
};
Wallet w;                    // @start
for (int x : amounts) w.take(x);
std::cout << w.get();        // @after
`,
    'pl-cpp-cla-static': prog`
class Ticket {
  static inline int next = 1;  // @start
  int number;
public:
  Ticket() : number(next) {    // @make
    next++;                    // @count
  }
};
// one next, many numbers   @after
`,
  },
  syntax: {
    class: [
      ['struct Counter', 'a new type with this name'],
      ' {\n    ',
      ['int n = 0;', 'a member: each object has its own'],
      '\n    ',
      ['void click() { n++; }', 'a member function: works on its object'],
      '\n}',
      [';', 'do not forget it'],
      '\n\n',
      ['Counter a;', 'one object of this type'],
      '\n',
      ['a.click();', 'call it on a'],
    ],
    ctor: [
      'class Timer {\npublic:\n    ',
      ['Timer(int total)', 'the name of the class, and no return type'],
      '\n        ',
      [':', 'here the list of members begins'],
      ' ',
      ['min(total / 60)', 'fill the member min with this'],
      ', sec(total % 60) {}\nprivate:\n    int min;\n    int sec ',
      ['= 0', 'the value when the list does not name it'],
      ';\n};\n\n',
      ['Timer t(200);', 'make one: the constructor runs'],
    ],
    access: [
      'class Wallet {\n',
      ['public:', 'from here on: for everyone'],
      '\n    bool take(int amount);\n    int get() const;\n',
      ['private:', 'from here on: only for functions of Wallet'],
      '\n    int balance = 100;\n};',
    ],
    'const-static': [
      'class Ticket {\n    ',
      ['static inline', 'one for the whole class, not one per object'],
      ' int next = 1;\n    int number = next++;\npublic:\n    int get() ',
      ['const', 'promises to change nothing in the object'],
      ' { return number; }\n    static int waiting() { return next - 1; }\n};\n\n',
      ['Ticket::waiting()', 'call it on the class; no object is needed'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    clicks: {
      code: prog`
#include <iostream>

struct Counter {
    int n = 0;
    void click() { n++; }
};

int main() {
    Counter a, b;
    a.click();
    a.click();
    b.click();
    std::cout << a.n << " " << b.n << "\n";
}
`,
      out: '2 1\n',
    },
    defaults: {
      code: prog`
#include <iostream>

class Box {
public:
    Box() {}
    explicit Box(int w) : width(w) {}
    void show() const { std::cout << width << " x " << height << "\n"; }
private:
    int width = 1;
    int height = 1;
};

int main() {
    Box(5).show();
    Box().show();
}
`,
      out: '5 x 1\n1 x 1\n',
    },
    wallet: {
      code: prog`
#include <iostream>

class Wallet {
public:
    explicit Wallet(int start) : balance(start) {}
    bool take(int amount) {
        if (amount < 0 || amount > balance) return false;
        balance -= amount;
        return true;
    }
    int get() const { return balance; }
private:
    int balance;
};

int main() {
    Wallet w(50);
    std::cout << w.take(30) << " ";
    std::cout << w.take(30) << " ";
    std::cout << w.get() << "\n";
}
`,
      out: '1 0 20\n',
    },
    alive: {
      code: prog`
#include <iostream>

class Thing {
public:
    Thing() { count++; }
    ~Thing() { count--; }
    static int alive() { return count; }
private:
    static inline int count = 0;
};

int main() {
    Thing a, b;
    {
        Thing c;
        std::cout << Thing::alive() << " ";
    }
    std::cout << Thing::alive() << "\n";
}
`,
      out: '3 2\n',
    },
  },
  breaks: {
    semicolon: {
      code: prog`
#include <iostream>

struct Point {
    int x;
    int y;
}

int main() {
    Point p{3, 4};
    std::cout << p.x << "\n";
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:6:2: error: expected ‘;’ after struct definition',
      match: 'expected ‘;’ after struct definition',
      why: 'A class ends with a semicolon, because you could name objects right there. A function does not need one.',
      fix: prog`
#include <iostream>

struct Point {
    int x;
    int y;
};

int main() {
    Point p{3, 4};
    std::cout << p.x << "\n";
}
`,
      out: '3\n',
    },
    'no-default': {
      code: prog`
#include <iostream>

class Timer {
public:
    explicit Timer(int s) : seconds(s) {}
    int get() const { return seconds; }
private:
    int seconds;
};

int main() {
    Timer all[3];
    std::cout << all[2].get() << "\n";
}
`,
      line: [5, 12],
      kind: 'compile',
      shows: 'main.cpp:12:16: error: no matching function for call to ‘Timer::Timer()’',
      match: 'no matching function for call to ‘Timer::Timer()’',
      why: 'Once you write a constructor, the empty one is no longer made for you. Give the argument a default value.',
      fix: prog`
#include <iostream>

class Timer {
public:
    explicit Timer(int s = 0) : seconds(s) {}
    int get() const { return seconds; }
private:
    int seconds;
};

int main() {
    Timer all[3];
    std::cout << all[2].get() << "\n";
}
`,
      out: '0\n',
    },
    'reach-in': {
      code: prog`
#include <iostream>

class Wallet {
public:
    void add(int amount) { if (amount > 0) balance += amount; }
    int get() const { return balance; }
private:
    int balance = 50;
};

int main() {
    Wallet w;
    w.balance += 10;
    std::cout << w.get() << "\n";
}
`,
      line: 13,
      kind: 'compile',
      shows: 'main.cpp:13:7: error: ‘int Wallet::balance’ is private within this context',
      match: 'is private within this context',
      why: 'main is not part of the class, so it cannot touch balance. add is the way in.',
      fix: prog`
#include <iostream>

class Wallet {
public:
    void add(int amount) { if (amount > 0) balance += amount; }
    int get() const { return balance; }
private:
    int balance = 50;
};

int main() {
    Wallet w;
    w.add(10);
    std::cout << w.get() << "\n";
}
`,
      out: '60\n',
    },
    'not-const': {
      code: prog`
#include <iostream>

class Box {
public:
    Box(int w, int h) : width(w), height(h) {}
    int area() { return width * height; }
private:
    int width, height;
};

void show(const Box& b) {
    std::cout << b.area() << "\n";
}

int main() {
    show(Box(3, 4));
}
`,
      line: 6,
      kind: 'compile',
      shows: 'main.cpp:12:24: error: passing ‘const Box’ as ‘this’ argument discards qualifiers [-fpermissive]',
      match: 'discards qualifiers',
      why: 'show promised not to change b, but area made no such promise. Add const after its brackets.',
      fix: prog`
#include <iostream>

class Box {
public:
    Box(int w, int h) : width(w), height(h) {}
    int area() const { return width * height; }
private:
    int width, height;
};

void show(const Box& b) {
    std::cout << b.area() << "\n";
}

int main() {
    show(Box(3, 4));
}
`,
      out: '12\n',
    },
  },
  arrange: {
    box: {
      before: '#include <iostream>\n',
      lines: [
        'class Box {',
        'public:',
        '    Box(int w, int h) : width(w), height({{h|w}}) {}',
        '    int area() const { return width {{*|+}} height; }',
        'private: int width, height;',
        '};',
      ],
      free: [[2, 3]],
      after: '\nint main() {\n    const Box b(3, 4);\n    std::cout << b.area() << "\\n";\n}',
      out: '12\n',
    },
    take: {
      before: '#include <iostream>\n\nclass Wallet {\n    int balance = 50;\npublic:\n    int get() const { return balance; }',
      lines: [
        '    bool take(int amount) {',
        '        if (amount < 0 || amount {{>|<}} balance) return {{false|true}};',
        '        balance -= amount;',
        '        return true;',
        '    }',
      ],
      after: '};\n\nint main() {\n    Wallet w;\n    for (int i = 0; i < 2; i++) {\n        bool ok = w.take(30);\n        std::cout << ok << " " << w.get() << "\\n";\n    }\n}',
      out: '1 20\n0 20\n',
    },
  },
  makes: {
    robot: {
      starter: '#include <iostream>\n#include <string>\n\nstruct Robot {\n    int x = 0;\n    int y = 0;\n    // write step here\n};\n\nint main() {\n    std::string steps;\n    std::cin >> steps;\n\n    // drive one robot through all the steps\n}\n',
      idiom: 'When every function of a type changes the same few members, a class is the natural home for them.',
    },
    clock: {
      starter: '#include <iostream>\n\nclass Clock {\npublic:\n    // write the constructor here\n    void show() const { std::cout << hours << ":" << minutes << "\\n"; }\nprivate:\n    int hours = 0;\n    int minutes = 0;\n};\n\nint main() {\n    int total;\n    std::cin >> total;\n    Clock c;\n    c.show();\n}\n',
      idiom: 'Write `explicit` before a constructor with one argument, unless the conversion is really wanted.',
    },
    battery: {
      starter: '#include <algorithm>\n#include <iostream>\n\nclass Battery {\npublic:\n    // your code here\nprivate:\n    int level = 50;\n};\n\nint main() {\n    Battery b;\n    for (int x; std::cin >> x; ) {\n        // change b, then print its level\n    }\n}\n',
      idiom: '`std::clamp(value, low, high)` replaces two ifs, and reads like the rule itself.',
    },
    tickets: {
      starter: '#include <iostream>\n#include <string>\n\nclass Ticket {\npublic:\n    // your code here\n};\n\nint main() {\n    for (std::string name; std::cin >> name; ) {\n        // make a ticket and print it\n    }\n}\n',
      idiom: 'Keep static data rare: it is a global variable with a nicer address.',
    },
  },
}
export default pack
