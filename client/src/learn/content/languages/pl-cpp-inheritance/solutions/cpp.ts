import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  savings: prog`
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
        a.year();
        std::cout << a.get() << "\n";
    }
}
`,
  staff: prog`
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
        Worker w(name, job);
        std::cout << w.name << " (" << w.job << ")\n";
    }
}
`,
  birthday: prog`
#include <iostream>
#include <string>

struct Animal {
    std::string name;
    int age = 0;
};

struct Dog : Animal {
    int tricks = 0;
};

void birthday(Animal& a) { a.age++; }

int main() {
    Dog d;
    std::cin >> d.name >> d.age >> d.tricks;
    birthday(d);
    std::cout << d.name << " " << d.age << " " << d.tricks << "\n";
}
`,
  recent: prog`
#include <deque>
#include <iostream>
#include <string>

class Recent {
public:
    void add(const std::string& w) {
        words.push_back(w);
        if (words.size() > 3) words.pop_front();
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
}
export default solutions
