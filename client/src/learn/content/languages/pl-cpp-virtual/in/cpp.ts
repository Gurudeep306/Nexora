import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* Virtual functions. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-vir-which': prog`
struct Shape {
  std::string plain() const
  { return "Shape"; }
  virtual std::string kind() const
  { return "Shape"; }
};
struct Circle : Shape {
  std::string kind()
    const override
  { return "Circle"; }
};
// Square and Star likewise
for (const auto& s : shapes) {    // @start,next
  std::cout << s->plain() << "\n" // @plain
            << s->kind() << "\n"; // @kind
}
// one loop, many answers   @after
`,
    'pl-cpp-vir-table': prog`
struct Shape {
  virtual double area() const
  { return 0; }
};                               // @tables
struct Circle : Shape {
  double r;                      // @make
  double area() const override
  { return 3 * r * r; }
};
// Square: side * side
for (const Shape* s : shapes)
  std::cout << s->area();        // @call,vptr,slot,jump
// done   @after
`,
    'pl-cpp-vir-abstract': prog`
struct Shape {                   // @base
  virtual double area() const = 0;
  virtual std::string name() const
  { return "shape"; }
};
struct Square : Shape {          // @copy
  // double area() const override   @area
  // std::string name() … override  @name
};
Square s;                        // @after
`,
    'pl-cpp-vir-destroy': prog`
struct Shape {
  // with and without virtual:
  ~Shape() {                    // @shape,base
    std::cout << "Shape gone\n";
  }
};
struct Image : Shape {
  int* pixels = new int[n];
  ~Image() {                    // @image
    delete[] pixels;
    std::cout << "pixels freed\n";
  }
};
Shape* s = new Image;           // @start,again
delete s;                       // @leak,after
`,
  },
  syntax: {
    virtual: [
      'struct Animal {\n    ',
      ['virtual', 'the object decides, not the pointer'],
      ' std::string sound() const { return "..."; }\n};\nstruct Cat : Animal {\n    std::string sound() const ',
      ['override', 'replaces the one of the base; the compiler checks it'],
      ' { return "meow"; }\n};\n\nCat c;\n',
      ['Animal& a = c;', 'call through a reference or a pointer'],
      '\n',
      ['a.sound()', 'gives meow'],
      ';',
    ],
    'by-hand': [
      'struct Table {\n    ',
      ['double (*area)(const void*)', 'a slot: the address of a function'],
      ';\n};\nstruct Circle {\n    ',
      ['const Table* vptr', 'the hidden pointer, in every object'],
      ';\n    double r;\n};\n\n',
      ['c.vptr->area(&c)', 'what c.area() turns into'],
      ';',
    ],
    pure: [
      'struct Shape {\n    virtual double area() const ',
      ['= 0;', 'no body here: each complete class must write one'],
      '\n    ',
      ['virtual ~Shape() = default;', 'every base class needs this line'],
      '\n};\nstruct Square : Shape {\n    double side = 1;\n    ',
      ['double area() const override', 'the promise is kept'],
      ' { return side * side; }\n};\n\n',
      ['Shape s;', 'refused: Shape is abstract'],
    ],
    'virtual-dtor': [
      'struct Shape {\n    ',
      ['virtual ~Shape()', 'delete through a Shape* finds the right one'],
      ' ',
      ['= default;', 'nothing special to do'],
      '\n};\n\n',
      ['std::unique_ptr<Shape>', 'may hold a Circle, and deletes it properly'],
      ' s = std::make_unique<Circle>();',
    ],
  },
  bridge: {},
  labs: {
    'two-names': {
      code: prog`
#include <iostream>

struct Animal {
    void plain() const { std::cout << "animal "; }
    virtual void sound() const { std::cout << "animal\n"; }
};

struct Cat : Animal {
    void plain() const { std::cout << "cat "; }
    void sound() const override { std::cout << "cat\n"; }
};

int main() {
    Cat c;
    const Animal& a = c;
    a.plain();
    a.sound();
}
`,
      out: 'animal cat\n',
    },
    sizes: {
      code: prog`
#include <iostream>

struct Plain {
    int x = 1;
    int get() const { return x; }
};

struct Virtual {
    int x = 1;
    virtual int get() const { return x; }
};

int main() {
    std::cout << sizeof(Plain) << " and " << sizeof(Virtual) << "\n";
}
`,
      out: '4 and 16\n',
    },
    total: {
      code: prog`
#include <iostream>
#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;
    virtual int area() const = 0;
};
struct Rect : Shape {
    int w, h;
    Rect(int w, int h) : w(w), h(h) {}
    int area() const override { return w * h; }
};
struct Square : Rect {
    explicit Square(int side) : Rect(side, side) {}
};

int main() {
    std::vector<std::unique_ptr<Shape>> all;
    all.push_back(std::make_unique<Square>(2));
    all.push_back(std::make_unique<Rect>(3, 4));
    int sum = 0;
    for (const auto& s : all) sum += s->area();
    std::cout << sum << "\n";
}
`,
      out: '16\n',
    },
    order: {
      code: prog`
#include <iostream>
#include <memory>

struct Base {
    virtual ~Base() { std::cout << "base\n"; }
};
struct Derived : Base {
    ~Derived() override { std::cout << "derived "; }
};

int main() {
    std::unique_ptr<Base> p = std::make_unique<Derived>();
}
`,
      out: 'derived base\n',
    },
  },
  breaks: {
    'by-value': {
      code: prog`
#include <iostream>
#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;
    virtual const char* name() const { return "shape"; }
};
struct Square : Shape {
    const char* name() const override { return "square"; }
};
struct Circle : Shape {
    const char* name() const override { return "circle"; }
};

int main() {
    std::vector<Shape> all;
    all.push_back(Square());
    all.push_back(Circle());
    for (const auto& s : all) std::cout << s.name() << " ";
    std::cout << "\n";
}
`,
      line: 17,
      kind: 'wrong',
      shows: 'shape shape \n',
      why: 'The vector holds plain Shapes, so each one was cut down to a Shape. Keep pointers, and the objects stay whole.',
      fix: prog`
#include <iostream>
#include <memory>
#include <vector>

struct Shape {
    virtual ~Shape() = default;
    virtual const char* name() const { return "shape"; }
};
struct Square : Shape {
    const char* name() const override { return "square"; }
};
struct Circle : Shape {
    const char* name() const override { return "circle"; }
};

int main() {
    std::vector<std::unique_ptr<Shape>> all;
    all.push_back(std::make_unique<Square>());
    all.push_back(std::make_unique<Circle>());
    for (const auto& s : all) std::cout << s->name() << " ";
    std::cout << "\n";
}
`,
      out: 'square circle \n',
    },
    'in-constructor': {
      code: prog`
#include <iostream>

struct Shape {
    Shape() { hello(); }
    virtual ~Shape() = default;
    virtual void hello() const { std::cout << "shape\n"; }
};

struct Square : Shape {
    void hello() const override { std::cout << "square\n"; }
};

int main() {
    Square s;
}
`,
      line: [4, 14],
      kind: 'wrong',
      shows: 'shape\n',
      why: 'While the Shape part is being built, there is no Square yet, so the table is still that of Shape. Call it when the object is complete.',
      fix: prog`
#include <iostream>

struct Shape {
    Shape() = default;
    virtual ~Shape() = default;
    virtual void hello() const { std::cout << "shape\n"; }
};

struct Square : Shape {
    void hello() const override { std::cout << "square\n"; }
};

int main() {
    Square s;
    s.hello();
}
`,
      out: 'square\n',
    },
    almost: {
      code: prog`
#include <iostream>

struct Shape {
    virtual ~Shape() = default;
    virtual int area() const = 0;
};

struct Square : Shape {
    int side = 3;
    int area() { return side * side; }
};

int main() {
    Square s;
    std::cout << s.area() << "\n";
}
`,
      line: 10,
      kind: 'compile',
      shows: 'main.cpp:14:12: error: cannot declare variable ‘s’ to be of abstract type ‘Square’',
      match: 'to be of abstract type ‘Square’',
      why: 'The base says area() const, and this one has no const. So it is another function, and the promise is still open. With override, the error would point right here.',
      fix: prog`
#include <iostream>

struct Shape {
    virtual ~Shape() = default;
    virtual int area() const = 0;
};

struct Square : Shape {
    int side = 3;
    int area() const override { return side * side; }
};

int main() {
    Square s;
    std::cout << s.area() << "\n";
}
`,
      out: '9\n',
    },
    'not-virtual': {
      code: prog`
#include <iostream>

struct Stream {
    ~Stream() { std::cout << "stream closed\n"; }
};

struct File : Stream {
    ~File() { std::cout << "file closed\n"; }
};

int main() {
    Stream* s = new File;
    delete s;
}
`,
      line: 4,
      kind: 'wrong',
      shows: 'stream closed\n',
      why: 's is a Stream*, so only ~Stream ran, and the file was never closed. One word in the base makes delete ask the object.',
      fix: prog`
#include <iostream>

struct Stream {
    virtual ~Stream() { std::cout << "stream closed\n"; }
};

struct File : Stream {
    ~File() { std::cout << "file closed\n"; }
};

int main() {
    Stream* s = new File;
    delete s;
}
`,
      out: 'file closed\nstream closed\n',
    },
  },
  arrange: {
    family: {
      before: '#include <iostream>\n#include <memory>\n#include <vector>\n\nstruct Shape {\n    virtual ~Shape() = default;\n    virtual const char* name() const { return "shape"; }\n};\nstruct Square : Shape {\n    const char* name() const override { return "square"; }\n};\nstruct Circle : Shape {\n    const char* name() const override { return "circle"; }\n};\n\nint main() {',
      lines: ['    std::vector<std::unique_ptr<{{Shape|Square}}>> all;', '    all.push_back(std::make_unique<{{Square|Shape}}>());', '    all.push_back(std::make_unique<Circle>());', '    for (const auto& s : all) {', '        std::cout << s{{->|.}}name() << "\\n";', '    }'],
      after: '}',
      out: 'square\ncircle\n',
    },
    interface: {
      before: '#include <iostream>\n',
      lines: ['struct Shape {', '    {{virtual|static}} int area() const = 0;', '};', 'struct Square : Shape { int side = 5;', '    int area() const override { return side {{*|+}} side; }', '};'],
      after: '\nint main() {\n    Square s;\n    const Shape& shape = s;\n    std::cout << shape.area() << "\\n";\n}',
      out: '25\n',
    },
  },
  makes: {
    farm: {
      starter: '#include <iostream>\n#include <memory>\n#include <string>\n\nstruct Animal {\n    virtual ~Animal() = default;\n    std::string sound() const { return "..."; }\n};\n\n// write Cat and Dog here\n\nstd::unique_ptr<Animal> make(const std::string& kind) {\n    // make the right one for this kind\n    return kind.empty() ? nullptr : std::make_unique<Animal>();\n}\n\nint main() {\n    for (std::string kind; std::cin >> kind; ) {\n        std::unique_ptr<Animal> a = make(kind);\n        std::cout << a->sound() << "\\n";\n    }\n}\n',
      idiom: 'Decide the kind once, where the object is made. Everywhere else, just call the virtual function.',
    },
    steps: {
      starter: '#include <iostream>\n#include <memory>\n#include <string>\n#include <vector>\n\nstruct Step {\n    virtual ~Step() = default;\n    virtual int run(int x) const { return x; }\n};\n\n// write Add and Mul here\n\nint main() {\n    int x, n;\n    std::string what;\n    std::cin >> x;\n    std::vector<std::unique_ptr<Step>> steps;\n    while (std::cin >> what >> n) {\n        // make the step\n    }\n    // send x through all steps\n    std::cout << x << "\\n";\n}\n',
      idiom: 'For small steps like these, a `std::vector<std::function<int(int)>>` with lambdas is shorter.',
    },
    'hand-table': {
      starter: '#include <iostream>\n#include <string>\n\nstruct Table {\n    int (*area)(int);\n    int (*around)(int);\n};\n\nstruct Shape {\n    const Table* vptr;\n    int size;\n};\n\nint square_area(int a) { return a * a; }\nint square_around(int a) { return 4 * a; }\nint circle_area(int r) { return 3 * r * r; }\nint circle_around(int r) { return 6 * r; }\n\n// write the two tables here\n\nint main() {\n    std::string kind;\n    int size;\n    while (std::cin >> kind >> size) {\n        Shape s = {nullptr, size};\n        // give s the table of its kind\n        // then call both functions through s.vptr\n        std::cout << s.size << "\\n";\n    }\n}\n',
      idiom: 'Write `virtual`, and the compiler makes the tables and sets the pointers. It never forgets one.',
    },
    fence: {
      starter: '#include <iostream>\n#include <memory>\n#include <string>\n#include <vector>\n\nstruct Bed {\n    virtual ~Bed() = default;\n    virtual int length() const = 0;\n};\n\n// write the two beds here\n\nint main() {\n    std::vector<std::unique_ptr<Bed>> beds;\n    for (std::string kind; std::cin >> kind; ) {\n        // read the sizes and make the bed\n    }\n    int total = 0;\n    std::cout << total << "\\n";\n}\n',
      idiom: 'Make the function in the base pure virtual when there is no honest default. A wrong default hides mistakes.',
    },
    wheels: {
      starter: '#include <iostream>\n\nstruct Part {\n    ~Part() { std::cout << "part gone\\n"; }\n};\n\nstruct Wheel : Part {\n    explicit Wheel(int) {}\n    // your code here\n};\n\nvoid make_and_delete(int number) {\n    Part* p = new Wheel(number);\n    delete p;\n}\n\nint main() {\n    for (int n; std::cin >> n; ) make_and_delete(n);\n}\n',
      idiom: 'Real code uses `std::unique_ptr<Part>` in place of new and delete. The destructor must be virtual all the same.',
    },
  },
}
export default pack
