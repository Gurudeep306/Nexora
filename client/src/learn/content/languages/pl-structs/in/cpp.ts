import { prog } from '../../prog'
import type { LangPack } from '../../pack'

const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-rec-snap': prog`
std::string name = "Asha";       // @loose

struct Student {
    std::string name;
    int mark;
};
Student s{name, mark};     // @make
s.mark += 5;                     // @change
std::cout << s.name << " "
          << s.mark;             // @done`,
    'pl-rec-copy': prog`
Student s{"Asha", 82};           // @start
Student t = s;                   // @copy
t.mark = mark;                   // @change
std::cout << s.mark << " "
          << t.mark;             // @read`,
    'pl-rec-scan': prog`
Student best = students[0];      // @start
for (const auto& s : students) {
    if (s.mark > best.mark)      // @look
        best = s;                // @better
}
std::cout << best.name << "\n";  // @done`,
    'pl-enum-light': prog`
Light light = Light::red;        // @start
for (int i = 0; i < n; i++) {
  if (light == Light::red)
    light = Light::green;        // @green
  else if (light == Light::green)
    light = Light::yellow;       // @yellow
  else
    light = Light::red;          // @red
}
std::cout << name(light) << "\n"; // @done`,
  },
  syntax: {
    record: [
      'struct ',
      ['Student', 'the name of the new type'],
      ' {\n    std::string name;\n    ',
      ['int mark;', 'a field and its type'],
      '\n}',
      [';', 'needed here, and easy to forget'],
      '\nStudent s',
      ['{"Asha", 82}', 'the values, fields in this order'],
      ';\n',
      ['s.mark', 'the mark inside s'],
      ' += 5;',
    ],
    copies: [
      'Student ',
      ['t = s', 'copies every field into t'],
      ';\nt.mark = 95;\n',
      ['Student&', 'the & makes another name, not a copy'],
      ' r = s;\n',
      ['r.mark', 'the mark of s itself'],
      ' = 60;',
    ],
    lists: [
      ['std::vector<Student>', 'a list that holds the records themselves'],
      ' students = {\n    ',
      ['{"Asha", 82}', 'one record, number 0'],
      ',\n    {"Ravi", 74},\n};\nfor (',
      ['const Student&', 'look at each, copy none'],
      ' s : students)\n    std::cout << ',
      ['s.name', 'a field of that record'],
      ';',
    ],
    enums: [
      ['enum class', 'a fixed set of choices'],
      ' Light { ',
      ['red', 'one choice'],
      ', green, yellow };\n\nLight light = ',
      ['Light::red', 'the set, two colons, the choice'],
      ';',
    ],
  },
  bridge: {
    record: {
      code: prog`
struct Student {
    std::string name;
    int mark;
};
Student s{"Asha", 82};
s.mark = 87;`,
      rows: {
        define: { code: 'struct Student { … };', look: 'struct' },
        make: { code: 'Student s{"Asha", 82}', look: '{ values }' },
        read: { code: 's.mark', look: 'dot' },
        change: { code: 's.mark = 87', look: 'dot =' },
      },
    },
    copies: {
      code: prog`
Student t = s;
Student& r = s;
std::cout << (t.mark == s.mark);`,
      rows: {
        assign: { code: 't = s', look: 't = s', means: 'copies', note: 'Write `Student&` to share.' },
        copy: { code: 't = s', look: 'plain =' },
        equal: { code: 't.mark == s.mark', look: 'field by field', note: '`t == s` works once you ask for it with `= default` (C++20).' },
      },
    },
    lists: {
      code: prog`
std::vector<Student> students = {{"Asha", 82}};
students.push_back({"Ravi", 74});
for (const Student& s : students)
    std::cout << s.name << "\n";`,
      rows: {
        type: { code: 'std::vector<Student>', look: 'vector' },
        add: { code: 'students.push_back(…)', look: 'push_back' },
        each: { code: 'for (Student& s : students)', look: 'for :', means: 'copies or leads', note: 'Without the &, s is a copy.' },
      },
    },
    enums: {
      code: prog`
enum class Light { red, green, yellow };

Light light = Light::red;`,
      rows: {
        define: { code: 'enum class Light { … };', look: 'enum' },
        use: { code: 'Light::red', look: 'Light::red' },
        under: { code: 'a whole number, kept apart', look: 'number', note: 'It never turns into an int by itself.' },
      },
    },
  },
  labs: {
    record: {
      code: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

int main() {
    Student asha{"Asha", 82};
    Student ravi{"Ravi", 74};
    asha.mark += 5;
    std::cout << asha.name << " " << asha.mark << "\n";
    std::cout << ravi.name << " " << ravi.mark << "\n";
}
`,
      out: 'Asha 87\nRavi 74\n',
    },
    copies: {
      code: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

int main() {
    Student s{"Asha", 82};
    Student t = s;
    t.mark = 95;
    Student& r = t;     // another name for t
    r.mark += 1;
    std::cout << s.mark << "\n";
    std::cout << t.mark << "\n";
}
`,
      out: '82\n96\n',
      ask: { miss: ['', 'That is written into t, a student of its own.', 'Nobody wrote a 0.', 'Nothing is added to s.'], answer: 0, why: 't = s copied every field, so s keeps 82. r is another name for t, which ends at 96.' },
    },
    lists: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

int main() {
    std::vector<Student> students = {
        {"Asha", 82},
        {"Ravi", 74},
        {"Meena", 91},
    };
    for (const Student& s : students) {
        if (s.mark >= 80) std::cout << s.name << "\n";
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    enums: {
      code: prog`
#include <iostream>

enum class Light { red, green, yellow };

Light after(Light light) {
    switch (light) {
    case Light::red:   return Light::green;
    case Light::green: return Light::yellow;
    default:           return Light::red;
    }
}

const char* name(Light light) {
    if (light == Light::red) return "red";
    if (light == Light::green) return "green";
    return "yellow";
}

int main() {
    Light light = Light::red;
    for (int i = 0; i < 4; i++) light = after(light);
    std::cout << name(light) << "\n";
}
`,
      out: 'green\n',
    },
  },
  breaks: {
    record: {
      code: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

int main() {
    Student s{"Asha", 82};
    std::cout << s.marks << "\n";
}
`,
      kind: 'compile',
      line: 11,
      shows: "error: 'struct Student' has no member named 'marks'; did you mean 'mark'?",
      match: 'has no member named',
      why: 'The compiler knows every field, so it even offers the right one.',
      fix: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

int main() {
    Student s{"Asha", 82};
    std::cout << s.mark << "\n";
}
`,
      out: '82\n',
    },
    copies: {
      code: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

void raise_mark(Student s) {
    s.mark += 5;
}

int main() {
    Student asha{"Asha", 82};
    raise_mark(asha);
    std::cout << asha.mark << "\n";
}
`,
      kind: 'wrong',
      line: [9, 10],
      shows: '82\n',
      why: 'The function got a copy and raised that. With an & it reaches the real one.',
      fix: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

void raise_mark(Student& s) {
    s.mark += 5;
}

int main() {
    Student asha{"Asha", 82};
    raise_mark(asha);
    std::cout << asha.mark << "\n";
}
`,
      out: '87\n',
    },
    lists: {
      code: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

int main() {
    std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}};
    for (Student s : students) s.mark += 5;
    for (const Student& s : students) std::cout << s.name << " " << s.mark << "\n";
}
`,
      kind: 'wrong',
      line: 12,
      shows: 'Asha 82\nRavi 74\n',
      why: 's is a copy of each record. The copies grow and are thrown away.',
      fix: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

int main() {
    std::vector<Student> students = {{"Asha", 82}, {"Ravi", 74}};
    for (Student& s : students) s.mark += 5;
    for (const Student& s : students) std::cout << s.name << " " << s.mark << "\n";
}
`,
      out: 'Asha 87\nRavi 79\n',
    },
    enums: {
      code: prog`
#include <iostream>

enum class Light { red, green, yellow };

int main() {
    Light light = Light::yellow;
    light = light + 1;
    std::cout << (light == Light::red ? "stop" : "drive") << "\n";
}
`,
      kind: 'compile',
      line: 7,
      shows: "error: no match for 'operator+' (operand types are 'Light' and 'int')",
      match: 'no match for',
      why: 'A Light is not a number, so there is no yellow + 1. That is the point of `enum class`.',
      fix: prog`
#include <iostream>

enum class Light { red, green, yellow };

Light after(Light light) {
    if (light == Light::red) return Light::green;
    if (light == Light::green) return Light::yellow;
    return Light::red;
}

int main() {
    Light light = after(Light::yellow);
    std::cout << (light == Light::red ? "stop" : "drive") << "\n";
}
`,
      out: 'stop\n',
    },
  },
  arrange: {
    good: {
      before: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

int main() {`,
      lines: [
        '    std::vector<Student> students = { {"Asha", 82}, {"Ravi", 74}, {"Meena", 80} };',
        '    for (const Student& s : students) {',
        '        if ({{s.mark >= 80|s.mark > 80|mark >= 80}}) {',
        '            std::cout << {{s.name|s.mark|name}} << "\\n";',
      ],
      after: prog`
        }
    }
}
`,
      out: 'Asha\nMeena\n',
    },
    box: {
      before: prog`
#include <iostream>

int main() {`,
      lines: [
        '    struct Box {',
        '        int width;',
        '        int height;',
        '    };',
        '    Box b = { {{4, 3|3, 4}} };',
        '    b.{{width|height}} += 1;',
        '    std::cout << {{b.width|width|Box.width}} << " x " << b.height << "\\n";',
      ],
      after: '}\n',
      out: '5 x 3\n',
    },
  },
  makes: {
    bigger: {
      idiom: 'Small records by value, large ones as `const Rect&`.',
      starter: prog`
#include <iostream>

struct Rect {
    int width;
    int height;
};

Rect bigger(Rect a, Rect b) {
    // hand back the one with the larger area
    (void)b;            // delete this line when you use b
    return a;
}

int main() {
    Rect a, b;
    std::cin >> a.width >> a.height >> b.width >> b.height;
    Rect r = bigger(a, b);
    std::cout << r.width << " " << r.height << "\n";
}
`,
    },
    raised: {
      idiom: '`return {s.name, …};` builds the new student in place.',
      starter: prog`
#include <iostream>
#include <string>

struct Student {
    std::string name;
    int mark;
};

Student raised(Student& s) {
    // this changes the old student; make a new one instead
    s.mark += 5;
    return s;
}

int main() {
    Student s;
    std::cin >> s.name >> s.mark;
    Student t = raised(s);
    std::cout << s.name << " " << s.mark << "\n";
    std::cout << t.name << " " << t.mark << "\n";
}
`,
    },
    top: {
      idiom: '`std::max_element` with a comparison hands back the first best one.',
      starter: prog`
#include <iostream>
#include <string>
#include <vector>

struct Student {
    std::string name;
    int mark;
};

Student top(const std::vector<Student>& students) {
    // find the one with the highest mark
    return students.back();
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
    },
    seconds: {
      idiom: 'A `switch` over an `enum class`, one line for each case.',
      starter: prog`
#include <iostream>

enum class Light { red, green, yellow };

int seconds(Light light) {
    // 30 for red, 25 for green, 5 for yellow
    (void)light;        // delete this line when you use light
    return 0;
}

int main() {
    int n, total = 0;
    std::cin >> n;
    Light lights[] = {Light::red, Light::green, Light::yellow};
    for (int i = 0; i < n; i++) total += seconds(lights[i % 3]);
    std::cout << total << "\n";
}
`,
    },
  },
  questions: {
    'enm-cover': { options: ['It is always an error', 'With `-Wall`, gcc warns about a switch over the enum that forgot it and has no default', 'The new choice is turned into red', 'The program can’t have a fourth choice'], miss: ['It is allowed. The switch just does nothing for it.', '', 'No choice is ever changed for you.', 'You may add as many as you like.'], explain: 'A default would silence the warning, so leave it out when you mean to handle every choice.' },
    'rec-cp-who': { answer: 0, miss: ['', 'For that t would have to be a pointer.', 's keeps its record.', 't gets every field.'], explain: 'A struct is a value. All its fields are copied, and from then on the two go their own ways.' },
    'rec-out': { code: prog`
struct Point { int x; int y; };

Point p{1, 3};
p.x += 7;
std::cout << p.x + p.y << "\n";` },
    'rec-cp-out': { code: prog`
Point p{1, 3};
Point q = p;
q.x = 9;
std::cout << p.x << "\n";`, answer: 1, explain: 'q = p copied both fields. The 9 goes into q, and p.x is still 1.' },
    'rec-cp-fn': { miss: ['The function changed only what it was given.', '', 'Nothing forbids it.'], prompt: 'The function `void clear(Student s)` sets the mark of s to 0. The caller passes its record. What is the mark in the caller afterwards?', answer: 1, explain: 'Without an & the function receives a copy. `Student& s` would reach the original.' },
  },
}
export default pack
