import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Inheritance. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-inh-inside': prog`
struct Animal {
  std::string name;
  int age;
  void birthday() { age++; }  // @base,grow
};
struct Dog : Animal {
  int tricks;
  void learn() { tricks++; }  // @own,trick
};
Dog d{{"Rex", age}, tricks};  // @make
d.birthday();
d.learn();
std::cout << d.age << " "     // @after
          << d.tricks;
`,
    'pl-cpp-inh-order': prog`
struct Animal {
  std::string name;
  Animal(std::string n)
      : name(n) {              // @base
    std::cout << name
      << " is an animal\n";    // @base
  }
  ~Animal() {                  // @end-base
    std::cout << name
      << " is gone\n";         // @end-base
  }
};
struct Dog : Animal {
  int tricks;
  Dog(std::string n)
      : Animal(n),             // @call
        tricks(0) {            // @derived
    std::cout << name
      << " is a dog\n";        // @derived
  }
  ~Dog() {                     // @end-derived
    std::cout << name
      << " is no dog now\n";   // @end-derived
  }
};
{
  Dog d(name);                 // @start,ready
}
`,
    'pl-cpp-inh-slice': prog`
struct Animal {
  std::string name;
  int age;
};
struct Dog : Animal {
  int tricks;
};
Dog d{"Rex", 3, {=k}}; // @start
Animal a = d;      // @name,age,cut
Animal& r = d;     // @ref
// r is no copy   @after
`,
    'pl-cpp-inh-has': prog`
class Engine {
  bool on = false;
  int fuel;
public:
  Engine(int f) : fuel(f) {}
  bool start() {
    return on = fuel > 0;    // @engine
  }
};
class Car {
  int doors = 4;
  Engine engine;
public:
  Car(int f) : engine(f) {}
  bool start() {             // @ask
    return engine.start();   // @pass,back
  }
};
Car c(litres);               // @make
std::cout << (c.start() ? "drive"
              : "no fuel");  // @after
`,
  },
  syntax: {
    derive: [
      'class Animal {\npublic:\n    void eat();\n};\n\nclass Dog ',
      [': public Animal', 'every Dog is an Animal, and everyone may know'],
      ' {\npublic:\n    ',
      ['void bark();', 'what is new in a Dog'],
      '\n};\n\nDog d;\n',
      ['d.eat();', 'from Animal'],
      '\n',
      ['d.bark();', 'from Dog'],
      '\n',
      ['Animal& a = d;', 'fits: a Dog is an Animal'],
    ],
    'base-ctor': [
      'Dog(std::string n, int t)\n    : ',
      ['Animal(n)', 'first the base part, by its constructor'],
      ', ',
      ['tricks(t)', 'then its own members'],
      ' {}\n\n',
      ['using Animal::Animal;', 'or: take over all constructors of Animal'],
    ],
    slice: [
      ['Animal a = d;', 'a new Animal: the Dog part is cut off'],
      '\n',
      ['Animal& r = d;', 'another name for the whole Dog'],
      '\n',
      ['Animal* p = &d;', 'the address of the whole Dog'],
      '\nvoid show(',
      ['const Animal& a', 'takes any Animal, and cuts nothing'],
      ');',
    ],
    has: [
      'class Car {\npublic:\n    ',
      ['bool start() { return engine.start(); }', 'pass the work on'],
      '\nprivate:\n    ',
      ['Engine engine;', 'has a: a member'],
      '\n};\n\nclass Taxi ',
      [': public Car', 'is a: a base class'],
      ' {};',
    ],
  },
  bridge: {},
  labs: {
    both: {
      code: prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    int age;
    void birthday() { age++; }
};

struct Dog : Animal {
    int tricks;
    void learn() { tricks++; }
};

int main() {
    Dog d{{"Rex", 3}, 0};
    d.birthday();
    d.learn();
    std::cout << d.name << " " << d.age << " " << d.tricks << "\n";
}
`,
      out: 'Rex 4 1\n',
    },
    'three-levels': {
      code: prog`
#include <iostream>

struct Animal {
    Animal() { std::cout << "Animal "; }
};
struct Dog : Animal {
    Dog() { std::cout << "Dog "; }
};
struct Puppy : Dog {
    Puppy() { std::cout << "Puppy\n"; }
};

int main() {
    Puppy p;
}
`,
      out: 'Animal Dog Puppy\n',
    },
    sizes: {
      code: prog`
#include <iostream>

struct Animal { int age = 3; };
struct Dog : Animal { int tricks = 5; };

int main() {
    Dog d;
    Animal a = d;
    std::cout << sizeof(d) << " " << sizeof(a) << "\n";
}
`,
      out: '8 4\n',
    },
    'too-much': {
      code: prog`
#include <iostream>
#include <vector>

class Pile : public std::vector<int> {
public:
    void put(int x) { push_back(x); }
};

int main() {
    Pile p;
    p.put(1);
    p.put(2);
    p.clear();
    std::cout << p.size() << "\n";
}
`,
      out: '0\n',
    },
  },
  breaks: {
    closed: {
      code: prog`
#include <iostream>

class Animal {
public:
    void eat() { std::cout << "yum\n"; }
};

class Dog : Animal {
};

int main() {
    Dog d;
    d.eat();
}
`,
      line: 8,
      kind: 'compile',
      shows: 'main.cpp:13:10: error: ‘void Animal::eat()’ is inaccessible within this context',
      match: 'is inaccessible within this context',
      why: 'Without the word public, a class inherits in private: Dog can use eat inside, but main cannot.',
      fix: prog`
#include <iostream>

class Animal {
public:
    void eat() { std::cout << "yum\n"; }
};

class Dog : public Animal {
};

int main() {
    Dog d;
    d.eat();
}
`,
      out: 'yum\n',
    },
    'no-base-value': {
      code: prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    explicit Animal(std::string n) : name(n) {}
};

struct Dog : Animal {
    explicit Dog(std::string n) { name = n; }
};

int main() {
    Dog d("Rex");
    std::cout << d.name << "\n";
}
`,
      line: 10,
      kind: 'compile',
      shows: 'main.cpp:10:33: error: no matching function for call to ‘Animal::Animal()’',
      match: 'no matching function for call to ‘Animal::Animal()’',
      why: 'When the body starts, the Animal must be ready already, and it cannot be made without a name. Hand it down in the list.',
      fix: prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    explicit Animal(std::string n) : name(n) {}
};

struct Dog : Animal {
    explicit Dog(std::string n) : Animal(n) {}
};

int main() {
    Dog d("Rex");
    std::cout << d.name << "\n";
}
`,
      out: 'Rex\n',
    },
    gone: {
      code: prog`
#include <iostream>

struct Animal { int age = 1; };
struct Dog : Animal { int tricks = 3; };

int main() {
    Dog rex;
    Animal a = rex;
    std::cout << a.tricks << "\n";
}
`,
      line: [8, 9],
      kind: 'compile',
      shows: 'main.cpp:9:20: error: ‘struct Animal’ has no member named ‘tricks’',
      match: 'has no member named ‘tricks’',
      why: 'a is an Animal, made from the Animal part of rex. It has no tricks. A reference to a Dog keeps everything.',
      fix: prog`
#include <iostream>

struct Animal { int age = 1; };
struct Dog : Animal { int tricks = 3; };

int main() {
    Dog rex;
    const Dog& a = rex;
    std::cout << a.tricks << "\n";
}
`,
      out: '3\n',
    },
    square: {
      code: prog`
#include <iostream>

struct Rect {
    int w = 1, h = 1;
    void set_width(int x) { w = x; }
};

struct Square : Rect {
    explicit Square(int side) { w = side; h = side; }

};

int main() {
    Square s(3);
    s.set_width(4);
    std::cout << s.w << " x " << s.h << "\n";
}
`,
      line: 8,
      kind: 'wrong',
      shows: '4 x 3\n',
      why: 'set_width comes from Rect and knows nothing of squares. A Square that *has* one side offers only what makes sense for it.',
      fix: prog`
#include <iostream>

struct Rect {
    int w = 1, h = 1;
    void set_width(int x) { w = x; }
};

struct Square {
    explicit Square(int side) { w = side; h = side; }
    void set_width(int x) { w = x; h = x; }
    int w, h;
};

int main() {
    Square s(3);
    s.set_width(4);
    std::cout << s.w << " x " << s.h << "\n";
}
`,
      out: '4 x 4\n',
    },
  },
  arrange: {
    bark: {
      before: '#include <iostream>\n\nclass Animal {\npublic:\n    void eat() { std::cout << "yum\\n"; }\n};\n',
      lines: ['class Dog : {{public|private}} {{Animal|Dog}} {', 'public:', '    void bark() { std::cout << "woof\\n"; }', '};'],
      after: '\nint main() {\n    Dog d;\n    d.eat();\n    d.bark();\n}',
      out: 'yum\nwoof\n',
    },
    constructor: {
      before: '#include <iostream>\n#include <string>\n\nstruct Animal {\n    std::string name;\n    explicit Animal(std::string n) : name(n) {}\n};\n\nstruct Dog : Animal {\n    int tricks;',
      lines: ['    Dog(std::string n, int t)', '        : {{Animal(n)|name(n)}}, tricks({{t|n}}) {', '        std::cout << name << " knows " << tricks << "\\n";', '    }'],
      after: '};\n\nint main() {\n    Dog d("Rex", 3);\n}',
      out: 'Rex knows 3\n',
    },
  },
  makes: {
    savings: {
      starter: '#include <iostream>\n\nclass Account {\npublic:\n    explicit Account(int start) : balance(start) {}\n    void add(int amount) { balance += amount; }\n    int get() const { return balance; }\nprivate:\n    int balance;\n};\n\n// write Savings here\n\nint main() {\n    int start, years;\n    std::cin >> start >> years;\n    Account a(start);   // make it a Savings, and let the years pass\n    std::cout << a.get() << "\\n";\n}\n',
      idiom: 'Leave the data of the base private, and use its functions. Then its rules hold in every derived class.',
    },
    staff: {
      starter: '#include <iostream>\n#include <string>\n\nstruct Person {\n    std::string name = "?";\n    Person() = default;\n    explicit Person(std::string n) : name(n) {}\n};\n\n// write Worker here\n\nint main() {\n    std::string name, job;\n    while (std::cin >> name >> job) {\n        // make a Worker and print it\n    }\n}\n',
      idiom: 'Take strings by value and move them in: `Person(std::move(n)), job(std::move(j))`.',
    },
    birthday: {
      starter: '#include <iostream>\n#include <string>\n\nstruct Animal {\n    std::string name;\n    int age = 0;\n};\n\nstruct Dog : Animal {\n    int tricks = 0;\n};\n\n// write birthday here\n\nint main() {\n    Dog d;\n    std::cin >> d.name >> d.age >> d.tricks;\n    // call it\n    std::cout << d.name << " " << d.age << " " << d.tricks << "\\n";\n}\n',
      idiom: 'Functions for a whole family take the base class by reference: `Animal&` to change, `const Animal&` to read.',
    },
    recent: {
      starter: '#include <deque>\n#include <iostream>\n#include <string>\n\nclass Recent {\npublic:\n    // your code here\n};\n\nint main() {\n    Recent r;\n    for (std::string w; std::cin >> w; ) {\n        // add w\n    }\n    // show r\n}\n',
      idiom: 'Wrap a container and offer only the few calls that make sense. The type then explains itself.',
    },
  },
}
export default pack
