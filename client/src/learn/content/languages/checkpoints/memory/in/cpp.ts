import { prog } from '../../../prog'
import type { CheckPack } from '../../shape'

const pack: CheckPack = {
  lang: 'cpp',
  starter: prog`
#include <iostream>
#include <string>

int main() {
    int n;
    std::cin >> n;
    for (int i = 0; i < n; i++) {
        std::string name;
        int kilos;
        std::cin >> name >> kilos;
    }

    std::cout << "Total: 0 kg\n";
    std::cout << "Parcels:\n";
}
`,
  idioms: {
    load: '`for (Parcel& p : parcels)` works on the parcels in the list. Without the `&` it would fill copies.',
    heaviest: '`const std::vector<Parcel>&` looks at the list without copying it.',
    scans: '`enum class` keeps its names to itself, so it is always `Status::waiting`.',
    tomorrow: 'The new vector is handed back with a plain `return`. Its memory is given back by itself.',
    rises: 'A second vector that grows with `push_back`.',
    credit: 'A `Person&` leads to the person in the list, so `+=` changes that one.',
  },
  tasks: {
    rises: { starter: prog`
#include <iostream>
#include <vector>

void print(const std::vector<int>& numbers) {
    for (std::size_t i = 0; i < numbers.size(); i++) std::cout << (i > 0 ? " " : "") << numbers[i];
    std::cout << "\n";
}

int main() {
    std::vector<int> days;
    int day;
    while (std::cin >> day) days.push_back(day);

    print(days);
}
` },
    credit: { starter: prog`
#include <iostream>
#include <string>

int main() {
    int n;
    std::cin >> n;
    for (int i = 0; i < n; i++) {
        std::string name;
        int amount;
        std::cin >> name >> amount;
        std::cout << name << " " << amount << "\n";
    }
}
` },
  },
  questions: {
    names: { code: 'std::vector<int> a = {{=p}, {=q}};\nstd::vector<int>& b = a;\nstd::vector<int> c = a;\nb[1] = {=k};\nc[0] = 50;\nstd::cout << a[0] + a[1] << "\\n";' },
    turn: { top: 'struct Room { int w, h; };\n\nRoom turn(const Room& r) {\n    return {r.h, r.w};\n}', code: 'Room r = {{=w}, {=h}};\nstd::cout << turn(r).w << " " << r.w << "\\n";' },
    order: { top: 'void count(int n) {\n    if (n == 0) return;\n    count(n - 1);\n    std::cout << n << " ";\n}', code: 'count({=n});' },
    bigger: { top: 'struct Room { int w, h; };\n\nRoom bigger(const Room& a, const Room& b) {\n    if (b.w * b.h > a.w * a.w) return b;\n    return a;\n}', code: 'Room r = bigger({{=aw}, {=ah}}, {{=bw}, {=bh}});\nstd::cout << r.w << " " << r.h << "\\n";', line: 4, fix: '    if (b.w * b.h > a.w * a.h) return b;', why: 'For the second room it takes width times height, for the first width times width.' },
    kept: { code: 'std::vector<int> kept;\nfor (int i = 1; i <= {=n}; i++) {\n    kept.push_back(i);\n    if (kept.size() > {=k}) kept.erase(kept.begin());\n}\nfor (int x : kept) std::cout << x << " ";' },
    light: { top: 'enum class Light { red, green, yellow };\n\nint seconds(Light light) {\n    switch (light) {\n    case Light::red:   return {=r};\n    case Light::green: return {=g};\n    default:           return {=y};\n    }\n}', code: 'int total = 0;\nfor (Light light : {Light::red, Light::yellow, Light::red}) total += seconds(light);\nstd::cout << total << "\\n";' },
    untouched: { code: 'std::vector<int> a = {{=p}, 1};\nstd::vector<int>& b = a;\nb[0] = 99;\nstd::cout << a[0] << "\\n";', line: 2, fix: 'std::vector<int> b = a;', why: 'The `&` makes `b` a second name for `a`. Without it, `b` is a copy.' },
    good: { top: 'struct Student { std::string name; int mark; };', code: 'std::vector<Student> students = {{"Asha", 80}, {"Ravi", 74}, {"Meena", 91}};\nfor (const Student& s : students) {\n    if (s.mark > {=m}) std::cout << s.name << " ";\n}' },
    blocks: { top: 'std::vector<int> make(int n) {\n    return {n, n};\n}', code: 'std::vector<int> s = make({=a}), t = make({=a});\ns[0] = {=k};\nstd::cout << s[0] + t[0] << "\\n";' },
    again: { top: 'struct Student { std::string name; int mark; };', code: 'Student s = {"Asha", {=m}};\nStudent t = s;\nt.mark = {=k};\nstd::cout << s.mark << "\\n";', forms: [{ out: '82', wrong: { '95': '`t = s` copies the fields here. The 95 goes into `t` only.', '177': 'Nothing is added. The 95 takes the place of the 82 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 82.' }, { out: '60', wrong: { '75': '`t = s` copies the fields here. The 75 goes into `t` only.', '135': 'Nothing is added. The 75 takes the place of the 60 in `t`.' }, why: '`t` is a second record with fields of its own. `s` keeps its 60.' }] },
  },
}
export default pack
