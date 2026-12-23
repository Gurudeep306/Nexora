import { prog } from '../../prog'
import type { PackSolutions } from '../../pack'

const solutions: PackSolutions = {
  bigger: prog`
#include <iostream>

struct Rect {
    int width;
    int height;
};

Rect bigger(Rect a, Rect b) {
    if (b.width * b.height > a.width * a.height) return b;
    return a;
}

int main() {
    Rect a, b;
    std::cin >> a.width >> a.height >> b.width >> b.height;
    Rect r = bigger(a, b);
    std::cout << r.width << " " << r.height << "\n";
}
`,
  raised: prog`
#include <algorithm>
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

Student raised(const Student& s) {
    return {s.name, std::min(s.mark + 5, 100)};
}

int main() {
    Student s;
    std::cin >> s.name >> s.mark;
    Student t = raised(s);
    std::cout << s.name << " " << s.mark << "\n";
    std::cout << t.name << " " << t.mark << "\n";
}
`,
  top: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

Student top(const std::vector<Student>& students) {
    Student best = students[0];
    for (const Student& s : students)
        if (s.mark > best.mark) best = s;
    return best;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<Student> students(n);
    for (Student& s : students) std::cin >> s.name >> s.mark;
    Student best = top(students);
    std::cout << best.name << " " << best.mark << "\n";
}
`,
  seconds: prog`
#include <iostream>

enum class Light { red, green, yellow };

int seconds(Light light) {
    switch (light) {
    case Light::red:   return 30;
    case Light::green: return 25;
    default:           return 5;
    }
}

int main() {
    int n, total = 0;
    std::cin >> n;
    Light lights[] = {Light::red, Light::green, Light::yellow};
    for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
    std::cout << total << "\n";
}
`,
}
export default solutions
