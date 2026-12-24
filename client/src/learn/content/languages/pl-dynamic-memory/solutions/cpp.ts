import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  evens: prog`
#include <iostream>

int* evens(const int* a, int n, int* count) {
    int* out = new int[n + 1];
    int k = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] % 2 == 0) out[k++] = a[i];
    }
    *count = k;
    return out;
}

int main() {
    int a[100], n = 0, count = 0;
    while (n < 100 && std::cin >> a[n]) n++;
    int* e = evens(a, n, &count);
    std::cout << count << ":";
    for (int i = 0; i < count; i++) std::cout << " " << e[i];
    std::cout << "\n";
    delete[] e;
}
`,
  push: prog`
#include <algorithm>
#include <iostream>

struct List { int* items; int count, cap; };

void push(List& l, int x) {
    if (l.count == l.cap) {
        int bigger = l.cap * 2;
        int* moved = new int[bigger];
        std::copy(l.items, l.items + l.count, moved);
        delete[] l.items;
        l.items = moved;
        l.cap = bigger;
    }
    l.items[l.count] = x;
    l.count++;
}

int main() {
    List l{new int[2], 0, 2};
    int x;
    while (std::cin >> x) push(l, x);
    std::cout << l.count << " of " << l.cap << ":";
    for (int i = 0; i < l.count; i++) std::cout << " " << l.items[i];
    std::cout << "\n";
    delete[] l.items;
}
`,
  mirror: prog`
#include <iostream>

struct Point { int x, y; };

Point* mirror(Point* p) {
    return new Point{p->y, p->x};
}

int main() {
    Point* a = new Point{};
    if (!(std::cin >> a->x >> a->y)) return 1;
    Point* b = mirror(a);
    std::cout << a->x << " " << a->y << "\n" << b->x << " " << b->y << "\n";
    if (b != a) delete b;
    delete a;
}
`,
  join: prog`
#include <cstring>
#include <iostream>
#include <string>

char* join(const char* a, const char* b) {
    char* out = new char[std::strlen(a) + std::strlen(b) + 1];
    std::strcpy(out, a);
    std::strcpy(out + std::strlen(a), b);
    return out;
}

int main() {
    std::string a, b;
    if (!(std::cin >> a >> b)) return 1;
    char* both = join(a.c_str(), b.c_str());
    std::cout << both << "\n";
    delete[] both;
}
`,
  release: prog`
#include <iostream>

int taken = 0, back = 0;

template <typename T>
T* take(int n) {
    taken++;
    return new T[n]();
}

template <typename T>
void give(T* p) {
    back++;
    delete[] p;
}

void release(int** rows, int n) {
    for (int i = 0; i < n; i++) give(rows[i]);
    give(rows);
}

int main() {
    int n;
    if (!(std::cin >> n)) return 1;
    int** rows = take<int*>(n + 1);
    for (int i = 0; i < n; i++) rows[i] = take<int>(4);
    release(rows, n);
    std::cout << taken << " taken, " << back << " back\n";
}
`,
}
export default solutions
