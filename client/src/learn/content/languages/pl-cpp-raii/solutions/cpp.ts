import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  tags: prog`
#include <iostream>
#include <string>
#include <vector>

class Tag {
    std::string name;
public:
    explicit Tag(const std::string& n) : name(n) { std::cout << "<" << name << ">"; }
    ~Tag() { std::cout << "</" << name << ">"; }
    Tag(const Tag&) = delete;
    Tag& operator=(const Tag&) = delete;
};

void nest(const std::vector<std::string>& names, size_t i) {
    if (i == names.size()) {
        std::cout << "text";
        return;
    }
    Tag t(names[i]);
    nest(names, i + 1);
}

int main() {
    std::vector<std::string> names;
    for (std::string s; std::cin >> s; ) names.push_back(s);
    nest(names, 0);
    std::cout << "\n";
}
`,
  tree: prog`
#include <iostream>
#include <memory>

struct Node {
    int value;
    std::unique_ptr<Node> left, right;
    explicit Node(int v) : value(v) {}
};

void insert(std::unique_ptr<Node>& place, int x) {
    if (!place) place = std::make_unique<Node>(x);
    else if (x < place->value) insert(place->left, x);
    else if (x > place->value) insert(place->right, x);
}

void print(const std::unique_ptr<Node>& n) {
    if (!n) return;
    print(n->left);
    std::cout << n->value << " ";
    print(n->right);
}

int main() {
    std::unique_ptr<Node> root;
    for (int x; std::cin >> x; ) insert(root, x);
    print(root);
    std::cout << "\n";
}
`,
  names: prog`
#include <iostream>
#include <map>
#include <memory>
#include <string>

int main() {
    std::map<std::string, std::shared_ptr<int>> numbers;
    std::string what, name, other;
    while (std::cin >> what >> name) {
        int n = 0;
        if (what == "new" || what == "add") std::cin >> n;
        if (what == "same") std::cin >> other;

        if (what == "new") numbers[name] = std::make_shared<int>(n);
        else if (what == "same") numbers[name] = numbers[other];
        else if (what == "add") *numbers[name] += n;
        else if (what == "show") {
            const auto& p = numbers[name];
            std::cout << *p << " " << p.use_count() << "\n";
        }
    }
}
`,
  folders: prog`
#include <iostream>
#include <memory>
#include <string>

struct Folder {
    static inline int alive = 0;
    std::string name;
    std::shared_ptr<Folder> inside;
    std::weak_ptr<Folder> parent;
    explicit Folder(std::string n) : name(n) { alive++; }
    ~Folder() { alive--; }
    std::string path() const {
        if (auto p = parent.lock()) return p->path() + "/" + name;
        return name;
    }
};

int main() {
    {
        std::shared_ptr<Folder> top, last;
        for (std::string s; std::cin >> s; ) {
            auto f = std::make_shared<Folder>(s);
            if (!top) top = f;
            else {
                last->inside = f;
                f->parent = last;
            }
            last = f;
        }
        if (last) std::cout << last->path() << "\n";
    }
    std::cout << Folder::alive << " left\n";
}
`,
}
export default solutions
