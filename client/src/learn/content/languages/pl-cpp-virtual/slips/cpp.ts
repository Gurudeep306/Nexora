import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  farm: {
    'not-virtual': prog`
#include <iostream>
#include <memory>
#include <string>

struct Animal {
    virtual ~Animal() = default;
    std::string sound() const { return "..."; }
};

struct Cat : Animal {
    std::string sound() const { return "meow"; }
};

struct Dog : Animal {
    std::string sound() const { return "woof"; }
};

std::unique_ptr<Animal> make(const std::string& kind) {
    if (kind == "cat") return std::make_unique<Cat>();
    if (kind == "dog") return std::make_unique<Dog>();
    return std::make_unique<Animal>();
}

int main() {
    for (std::string kind; std::cin >> kind; ) {
        std::unique_ptr<Animal> a = make(kind);
        std::cout << a->sound() << "\n";
    }
}
`,
    'always-woof': prog`
#include <iostream>
#include <memory>
#include <string>

struct Animal {
    virtual ~Animal() = default;
    virtual std::string sound() const { return "..."; }
};

struct Cat : Animal {
    std::string sound() const override { return "meow"; }
};

struct Dog : Animal {
    std::string sound() const override { return "woof"; }
};

std::unique_ptr<Animal> make(const std::string& kind) {
    if (kind == "cat") return std::make_unique<Cat>();
    return std::make_unique<Dog>();
}

int main() {
    for (std::string kind; std::cin >> kind; ) {
        std::unique_ptr<Animal> a = make(kind);
        std::cout << a->sound() << "\n";
    }
}
`,
  },
  'hand-table': {
    'one-table': prog`
#include <iostream>
#include <string>

struct Table {
    int (*area)(int);
    int (*around)(int);
};

struct Shape {
    const Table* vptr;
    int size;
};

int square_area(int a) { return a * a; }
int square_around(int a) { return 4 * a; }
int circle_area(int r) { return 3 * r * r; }
int circle_around(int r) { return 6 * r; }

const Table square_table = {square_area, square_around};

int main() {
    std::string kind;
    int size;
    while (std::cin >> kind >> size) {
        Shape s = {&square_table, size};
        std::cout << s.vptr->area(s.size) << " " << s.vptr->around(s.size) << "\n";
    }
}
`,
    'slots-swapped': prog`
#include <iostream>
#include <string>

struct Table {
    int (*area)(int);
    int (*around)(int);
};

struct Shape {
    const Table* vptr;
    int size;
};

int square_area(int a) { return a * a; }
int square_around(int a) { return 4 * a; }
int circle_area(int r) { return 3 * r * r; }
int circle_around(int r) { return 6 * r; }

const Table square_table = {square_around, square_area};
const Table circle_table = {circle_around, circle_area};

int main() {
    std::string kind;
    int size;
    while (std::cin >> kind >> size) {
        Shape s = {&square_table, size};
        if (kind == "circle") s.vptr = &circle_table;
        std::cout << s.vptr->area(s.size) << " " << s.vptr->around(s.size) << "\n";
    }
}
`,
  },
  steps: {
    backwards: prog`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Step {
    virtual ~Step() = default;
    virtual int run(int x) const { return x; }
};

struct Add : Step {
    int n;
    explicit Add(int k) : n(k) {}
    int run(int x) const override { return x + n; }
};

struct Mul : Step {
    int n;
    explicit Mul(int k) : n(k) {}
    int run(int x) const override { return x * n; }
};

int main() {
    int x, n;
    std::string what;
    std::cin >> x;
    std::vector<std::unique_ptr<Step>> steps;
    while (std::cin >> what >> n) {
        if (what == "add") steps.push_back(std::make_unique<Add>(n));
        else steps.push_back(std::make_unique<Mul>(n));
    }
    for (size_t i = steps.size(); i > 0; i--) x = steps[i - 1]->run(x);
    std::cout << x << "\n";
}
`,
    unchanged: prog`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Step {
    virtual ~Step() = default;
    int run(int x) const { return x; }
};

struct Add : Step {
    int n;
    explicit Add(int k) : n(k) {}
    int run(int x) const { return x + n; }
};

struct Mul : Step {
    int n;
    explicit Mul(int k) : n(k) {}
    int run(int x) const { return x * n; }
};

int main() {
    int x, n;
    std::string what;
    std::cin >> x;
    std::vector<std::unique_ptr<Step>> steps;
    while (std::cin >> what >> n) {
        if (what == "add") steps.push_back(std::make_unique<Add>(n));
        else steps.push_back(std::make_unique<Mul>(n));
    }
    for (const auto& s : steps) x = s->run(x);
    std::cout << x << "\n";
}
`,
  },
  fence: {
    area: prog`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Bed {
    virtual ~Bed() = default;
    virtual int length() const = 0;
};

struct Rect : Bed {
    int a, b;
    Rect(int x, int y) : a(x), b(y) {}
    int length() const override { return a * b; }
};

struct Square : Bed {
    int a;
    explicit Square(int x) : a(x) {}
    int length() const override { return a * a; }
};

int main() {
    std::vector<std::unique_ptr<Bed>> beds;
    for (std::string kind; std::cin >> kind; ) {
        int a, b;
        std::cin >> a;
        if (kind == "square") {
            beds.push_back(std::make_unique<Square>(a));
        } else {
            std::cin >> b;
            beds.push_back(std::make_unique<Rect>(a, b));
        }
    }
    int total = 0;
    for (const auto& bed : beds) total += bed->length();
    std::cout << total << "\n";
}
`,
    'two-sides': prog`
#include <iostream>
#include <memory>
#include <string>
#include <vector>

struct Bed {
    virtual ~Bed() = default;
    virtual int length() const = 0;
};

struct Rect : Bed {
    int a, b;
    Rect(int x, int y) : a(x), b(y) {}
    int length() const override { return a + b; }
};

struct Square : Bed {
    int a;
    explicit Square(int x) : a(x) {}
    int length() const override { return 4 * a; }
};

int main() {
    std::vector<std::unique_ptr<Bed>> beds;
    for (std::string kind; std::cin >> kind; ) {
        int a, b;
        std::cin >> a;
        if (kind == "square") {
            beds.push_back(std::make_unique<Square>(a));
        } else {
            std::cin >> b;
            beds.push_back(std::make_unique<Rect>(a, b));
        }
    }
    int total = 0;
    for (const auto& bed : beds) total += bed->length();
    std::cout << total << "\n";
}
`,
  },
  wheels: {
    'only-part': prog`
#include <iostream>
#include <memory>

struct Part {
    ~Part() { std::cout << "part gone\n"; }
};

struct Wheel : Part {
    int number;
    explicit Wheel(int n) : number(n) {}
    ~Wheel() { std::cout << "wheel " << number << " gone\n"; }
};

void make_and_delete(int number) {
    std::unique_ptr<Part> p = std::make_unique<Wheel>(number);
}

int main() {
    for (int n; std::cin >> n; ) make_and_delete(n);
}
`,
    twice: prog`
#include <iostream>

struct Part {
    virtual ~Part() { std::cout << "part gone\n"; }
};

struct Wheel : Part {
    int number;
    explicit Wheel(int n) : number(n) {}
    ~Wheel() override { std::cout << "wheel " << number << " gone\npart gone\n"; }
};

void make_and_delete(int number) {
    Part* p = new Wheel(number);
    delete p;
}

int main() {
    for (int n; std::cin >> n; ) make_and_delete(n);
}
`,
  },
}
export default slips
