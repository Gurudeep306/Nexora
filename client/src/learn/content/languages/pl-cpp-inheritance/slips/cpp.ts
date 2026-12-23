import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  savings: {
    'same-each-year': prog`
#include <iostream>

class Account {
public:
    explicit Account(int start) : balance(start) {}
    void add(int amount) { balance += amount; }
    int get() const { return balance; }
private:
    int balance;
};

class Savings : public Account {
public:
    explicit Savings(int s) : Account(s), first(s) {}
    void year() { add(first / 10); }
private:
    int first;
};

int main() {
    int start, years;
    std::cin >> start >> years;
    Savings a(start);
    for (int i = 0; i < years; i++) {
        a.year();
        std::cout << a.get() << "\n";
    }
}
`,
    'interest-only': prog`
#include <iostream>

class Account {
public:
    explicit Account(int start) : balance(start) {}
    void add(int amount) { balance += amount; }
    int get() const { return balance; }
private:
    int balance;
};

class Savings : public Account {
public:
    using Account::Account;
    void year() { add(get() / 10); }
};

int main() {
    int start, years;
    std::cin >> start >> years;
    Savings a(start);
    for (int i = 0; i < years; i++) {
        int before = a.get();
        a.year();
        std::cout << a.get() - before << "\n";
    }
}
`,
  },
  staff: {
    nobody: prog`
#include <iostream>
#include <string>

struct Person {
    std::string name = "?";
    Person() = default;
    explicit Person(std::string n) : name(n) {}
};

struct Worker : Person {
    std::string job;
    Worker(std::string, std::string j) : job(j) {}
};

int main() {
    std::string name, job;
    while (std::cin >> name >> job) {
        Worker w(name, job);
        std::cout << w.name << " (" << w.job << ")\n";
    }
}
`,
    swapped: prog`
#include <iostream>
#include <string>

struct Person {
    std::string name = "?";
    Person() = default;
    explicit Person(std::string n) : name(n) {}
};

struct Worker : Person {
    std::string job;
    Worker(std::string n, std::string j) : Person(n), job(j) {}
};

int main() {
    std::string name, job;
    while (std::cin >> name >> job) {
        Worker w(job, name);
        std::cout << w.name << " (" << w.job << ")\n";
    }
}
`,
  },
  birthday: {
    'on-a-slice': prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    int age = 0;
};

struct Dog : Animal {
    int tricks = 0;
};

void birthday(Animal a) { a.age++; }

int main() {
    Dog d;
    std::cin >> d.name >> d.age >> d.tricks;
    birthday(d);
    std::cout << d.name << " " << d.age << " " << d.tricks << "\n";
}
`,
    'tricks-lost': prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    int age = 0;
};

struct Dog : Animal {
    int tricks = 0;
};

Dog birthday(Animal a) {
    a.age++;
    Dog d;
    d.name = a.name;
    d.age = a.age;
    return d;
}

int main() {
    Dog d;
    std::cin >> d.name >> d.age >> d.tricks;
    d = birthday(d);
    std::cout << d.name << " " << d.age << " " << d.tricks << "\n";
}
`,
  },
  recent: {
    'first-three': prog`
#include <deque>
#include <iostream>
#include <string>

class Recent {
public:
    void add(const std::string& w) {
        if (words.size() < 3) words.push_back(w);
    }
    void show() const {
        for (const std::string& w : words) std::cout << w << " ";
        std::cout << "\n";
    }
private:
    std::deque<std::string> words;
};

int main() {
    Recent r;
    for (std::string w; std::cin >> w; ) {
        r.add(w);
    }
    r.show();
}
`,
    'keeps-all': prog`
#include <deque>
#include <iostream>
#include <string>

class Recent {
public:
    void add(const std::string& w) {
        words.push_back(w);
    }
    void show() const {
        for (const std::string& w : words) std::cout << w << " ";
        std::cout << "\n";
    }
private:
    std::deque<std::string> words;
};

int main() {
    Recent r;
    for (std::string w; std::cin >> w; ) {
        r.add(w);
    }
    r.show();
}
`,
  },
}
export default slips
