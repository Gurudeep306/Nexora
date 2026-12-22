import type { PackSlips } from '../../pack'
import { prog } from '../../prog'

/* Common wrong programs, one per reply in pages.ts. Only the checker reads them. */
const slips: PackSlips = {
  tags: {
    'closed-early': prog`
#include <iostream>
#include <string>
#include <vector>

struct Tag {
    std::string word;
    explicit Tag(const std::string& w) : word(w) { std::cout << "<" << word << ">\n"; }
    ~Tag() { std::cout << "</" << word << ">\n"; }
};

void nest(const std::vector<std::string>& words, size_t i) {
    if (i == words.size()) return;
    Tag{words[i]};
    nest(words, i + 1);
}

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    nest(words, 0);
}
`,
    'no-slash': prog`
#include <iostream>
#include <string>
#include <vector>

struct Tag {
    std::string word;
    explicit Tag(const std::string& w) : word(w) { std::cout << "<" << word << ">\n"; }
    ~Tag() { std::cout << "<" << word << ">\n"; }
};

void nest(const std::vector<std::string>& words, size_t i) {
    if (i == words.size()) return;
    Tag t(words[i]);
    nest(words, i + 1);
}

int main() {
    std::vector<std::string> words;
    for (std::string w; std::cin >> w; ) words.push_back(w);
    nest(words, 0);
}
`,
  },
  undo: {
    'one-copy': prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> list;
    std::vector<std::vector<std::string>> saved;
    for (std::string w; std::cin >> w; ) {
        if (w == "save") {
            saved.push_back(list);
        } else if (w == "back") {
            if (!saved.empty()) {
                list = saved.back();
            }
        } else {
            list.push_back(w);
        }
    }
    for (const std::string& s : list) std::cout << s << " ";
    std::cout << "\n";
}
`,
    clears: prog`
#include <iostream>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> list;
    std::vector<std::vector<std::string>> saved;
    for (std::string w; std::cin >> w; ) {
        if (w == "save") {
            saved.push_back(list);
        } else if (w == "back") {
            list.clear();
        } else {
            list.push_back(w);
        }
    }
    for (const std::string& s : list) std::cout << s << " ";
    std::cout << "\n";
}
`,
  },
  bag: {
    copied: prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Item {
    static inline int copies = 0;
    std::string word;
    explicit Item(std::string w) : word(std::move(w)) {}
    Item(const Item& o) : word(o.word) { copies++; }
    Item(Item&& o) noexcept : word(std::move(o.word)) {}
};

int main() {
    std::vector<Item> bag;
    for (std::string w; std::cin >> w; ) {
        Item item(w);
        bag.push_back(item);
        std::cout << bag.back().word << "\n";
    }
    std::cout << "copies: " << Item::copies << "\n";
}
`,
    'empty-lines': prog`
#include <iostream>
#include <string>
#include <utility>
#include <vector>

struct Item {
    static inline int copies = 0;
    std::string word;
    explicit Item(std::string w) : word(std::move(w)) {}
    Item(const Item& o) : word(o.word) { copies++; }
    Item(Item&& o) noexcept : word(std::move(o.word)) {}
};

int main() {
    std::vector<Item> bag;
    for (std::string w; std::cin >> w; ) {
        Item item(w);
        bag.push_back(std::move(item));
        std::cout << item.word << "\n";
    }
    std::cout << "copies: " << Item::copies << "\n";
}
`,
  },
  'no-negatives': {
    'on-a-copy': prog`
#include <iostream>
#include <vector>

int fix(std::vector<int> v) {
    int count = 0;
    for (int& x : v) {
        if (x < 0) {
            x = 0;
            count++;
        }
    }
    return count;
}

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);

    int changed = fix(v);

    for (int x : v) std::cout << x << " ";
    std::cout << "\nchanged: " << changed << "\n";
}
`,
    'zeros-too': prog`
#include <iostream>
#include <vector>

int fix(std::vector<int>& v) {
    int count = 0;
    for (int& x : v) {
        if (x <= 0) {
            x = 0;
            count++;
        }
    }
    return count;
}

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);

    int changed = fix(v);

    for (int x : v) std::cout << x << " ";
    std::cout << "\nchanged: " << changed << "\n";
}
`,
  },
  deep: {
    'same-int': prog`
#include <iostream>

class Box {
public:
    explicit Box(int x) : p(new int(x)) {}
    Box(const Box& other) : p(other.p) {}
    Box& operator=(const Box&) = delete;
    int get() const { return *p; }
    void set(int x) { *p = x; }
private:
    int* p;
};

int main() {
    int x, y;
    std::cin >> x >> y;
    Box a(x);
    Box b = a;
    std::cout << "b starts with " << b.get() << "\n";
    b.set(y);
    std::cout << a.get() << " " << b.get() << "\n";
}
`,
    'value-lost': prog`
#include <iostream>

class Box {
public:
    explicit Box(int x) : p(new int(x)) {}
    Box(const Box&) : p(new int(0)) {}
    ~Box() { delete p; }
    Box& operator=(const Box&) = delete;
    int get() const { return *p; }
    void set(int x) { *p = x; }
private:
    int* p;
};

int main() {
    int x, y;
    std::cin >> x >> y;
    Box a(x);
    Box b = a;
    std::cout << "b starts with " << b.get() << "\n";
    b.set(y);
    std::cout << a.get() << " " << b.get() << "\n";
}
`,
  },
}
export default slips
