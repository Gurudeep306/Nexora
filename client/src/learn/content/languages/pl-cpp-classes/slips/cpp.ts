import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  robot: {
    'new-robot': prog`
#include <iostream>
#include <string>

struct Robot {
    int x = 0;
    int y = 0;
    void step(char c) {
        if (c == 'U') y++;
        if (c == 'D') y--;
        if (c == 'R') x++;
        if (c == 'L') x--;
    }
};

int main() {
    std::string steps;
    std::cin >> steps;
    Robot r;
    for (char c : steps) {
        r = Robot();
        r.step(c);
    }
    std::cout << r.x << " " << r.y << "\n";
}
`,
    'upside-down': prog`
#include <iostream>
#include <string>

struct Robot {
    int x = 0;
    int y = 0;
    void step(char c) {
        if (c == 'U') y--;
        if (c == 'D') y++;
        if (c == 'R') x++;
        if (c == 'L') x--;
    }
};

int main() {
    std::string steps;
    std::cin >> steps;
    Robot r;
    for (char c : steps) r.step(c);
    std::cout << r.x << " " << r.y << "\n";
}
`,
  },
  clock: {
    'no-zero': prog`
#include <iostream>

class Clock {
public:
    explicit Clock(int total) : hours(total / 60 % 24), minutes(total % 60) {}
    void show() const {
        std::cout << hours << ":" << minutes << "\n";
    }
private:
    int hours = 0;
    int minutes = 0;
};

int main() {
    int total;
    std::cin >> total;
    Clock c(total);
    c.show();
}
`,
    'no-wrap': prog`
#include <iostream>

class Clock {
public:
    explicit Clock(int total) : hours(total / 60), minutes(total % 60) {}
    void show() const {
        std::cout << hours << ":" << (minutes < 10 ? "0" : "") << minutes << "\n";
    }
private:
    int hours = 0;
    int minutes = 0;
};

int main() {
    int total;
    std::cin >> total;
    Clock c(total);
    c.show();
}
`,
  },
  battery: {
    refuse: prog`
#include <algorithm>
#include <iostream>

class Battery {
public:
    void change(int by) {
        if (level + by >= 0 && level + by <= 100) level += by;
    }
    int get() const { return level; }
private:
    int level = 50;
};

int main() {
    Battery b;
    for (int x; std::cin >> x; ) {
        b.change(x);
        std::cout << b.get() << "\n";
    }
}
`,
    'top-only': prog`
#include <algorithm>
#include <iostream>

class Battery {
public:
    void change(int by) {
        level = std::min(level + by, 100);
    }
    int get() const { return level; }
private:
    int level = 50;
};

int main() {
    Battery b;
    for (int x; std::cin >> x; ) {
        b.change(x);
        std::cout << b.get() << "\n";
    }
}
`,
  },
  tickets: {
    'own-counter': prog`
#include <iostream>
#include <string>

class Ticket {
public:
    explicit Ticket(const std::string& n) : number(next++), name(n) {}
    void show() const { std::cout << number << " " << name << "\n"; }
private:
    int next = 1;
    int number;
    std::string name;
};

int main() {
    for (std::string name; std::cin >> name; ) {
        Ticket t(name);
        t.show();
    }
}
`,
    'from-two': prog`
#include <iostream>
#include <string>

class Ticket {
public:
    explicit Ticket(const std::string& n) : number(++next), name(n) {}
    void show() const { std::cout << number << " " << name << "\n"; }
private:
    static inline int next = 1;
    int number;
    std::string name;
};

int main() {
    for (std::string name; std::cin >> name; ) {
        Ticket t(name);
        t.show();
    }
}
`,
  },
}
export default slips
