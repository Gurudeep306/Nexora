import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/* stack, queue and priority_queue. Outputs and messages are recorded from real runs. */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-ada-stack': prog`
std::stack<char> st;             // @start
for (char c : text) {
  if (opens(c)) st.push(c);      // @push
  else if (st.empty() ||
           !fits(st.top(), c))   // @check
    return no();                 // @bad
  else st.pop();                 // @pop
}
std::cout << (st.empty()         // @after
              ? "yes" : "no");
`,
    'pl-cpp-ada-queue': prog`
std::queue<Job> q = …;           // @start
while (!q.empty()) {
  Job job = q.front();           // @front
  q.pop();
  job.left--;
  time++;
  if (job.left > 0) q.push(job); // @back
  else done(job, time);          // @finish
}
// nobody is waiting   @after
`,
    'pl-cpp-ada-heap': prog`
std::priority_queue<int> pq = …; // @start
pq.push(x);                      // @push
std::cout << pq.top();           // @top
pq.pop();                        // @pop
// the next largest is up   @after
`,
    'pl-cpp-ada-keep': prog`
std::priority_queue<int,         // @start
    std::vector<int>,
    std::greater<int>> pq;
for (int x : marks) {
  pq.push(x);                    // @push
  if (pq.size() > k) pq.pop();   // @pop
}
std::cout << pq.top();           // @after
`,
  },
  syntax: {
    stack: [
      'std::stack<int> s;\n',
      ['s.push(7);', 'put it on top'],
      '\n',
      ['s.top()', 'read the top one; it stays'],
      ';\n',
      ['s.pop();', 'take the top one away; hands nothing back'],
      '\n',
      ['s.empty()', 'is nothing in it? ask before top and pop'],
      ';',
    ],
    queue: [
      'std::queue<std::string> q;\n',
      ['q.push("Asha");', 'join at the back'],
      '\n',
      ['q.front()', 'who is next; they stay'],
      ';\n',
      ['q.back()', 'who came last'],
      ';\n',
      ['q.pop();', 'the front one leaves; hands nothing back'],
    ],
    priority: [
      ['std::priority_queue<int>', 'the largest int is on top'],
      ' pq;\n',
      ['pq.push(7);', 'put it in; it finds its level'],
      '\n',
      ['pq.top()', 'read the largest'],
      ';\n',
      ['pq.pop();', 'take the largest away'],
    ],
    greater: [
      'std::priority_queue<',
      ['int', 'what it holds'],
      ',\n    ',
      ['std::vector<int>', 'what is inside: keep it as it is'],
      ',\n    ',
      ['std::greater<int>', 'the order: now the smallest is on top'],
      '> pq;',
    ],
  },
  bridge: {},
  labs: {
    reverse: {
      code: prog`
#include <iostream>
#include <stack>
#include <string>

int main() {
    std::stack<char> s;
    for (char c : std::string("stop")) s.push(c);
    while (!s.empty()) {
        std::cout << s.top();
        s.pop();
    }
    std::cout << "\n";
}
`,
      out: 'pots\n',
    },
    mixed: {
      code: prog`
#include <iostream>
#include <queue>
#include <string>

int main() {
    std::queue<std::string> q;
    q.push("Asha");
    q.push("Ravi");
    q.push("Zoya");
    q.pop();
    q.push("Meera");
    std::cout << q.front() << " and " << q.back() << "\n";
}
`,
      out: 'Ravi and Meera\n',
    },
    pops: {
      code: prog`
#include <iostream>
#include <queue>

int main() {
    std::priority_queue<int> pq;
    for (int x : {4, 9, 2, 9, 7}) pq.push(x);
    while (!pq.empty()) {
        std::cout << pq.top() << " ";
        pq.pop();
    }
    std::cout << "\n";
}
`,
      out: '9 9 7 4 2 \n',
    },
    nearest: {
      code: prog`
#include <functional>
#include <iostream>
#include <queue>
#include <string>
#include <vector>

using Place = std::pair<int, std::string>;   // distance, name

int main() {
    std::priority_queue<Place, std::vector<Place>, std::greater<Place>> pq;
    pq.push({5, "school"});
    pq.push({9, "market"});
    pq.push({2, "lake"});
    std::cout << pq.top().second << ", " << pq.top().first << "\n";
}
`,
      out: 'lake, 2\n',
    },
  },
  breaks: {
    'pop-value': {
      code: prog`
#include <iostream>
#include <stack>

int main() {
    std::stack<int> s;
    s.push(4);
    s.push(9);
    int x = s.pop();
    std::cout << x << "\n";
}
`,
      line: 8,
      kind: 'compile',
      shows: 'main.cpp:8:18: error: void value not ignored as it ought to be',
      match: 'void value not ignored',
      why: 'pop removes the top one and hands nothing back, "void". Read it with top first.',
      fix: prog`
#include <iostream>
#include <stack>

int main() {
    std::stack<int> s;
    s.push(4);
    s.push(9);
    int x = s.top();
    s.pop();
    std::cout << x << "\n";
}
`,
      out: '9\n',
    },
    'size-loop': {
      code: prog`
#include <iostream>
#include <queue>

int main() {
    std::queue<int> q;
    for (int i = 1; i <= 4; i++) q.push(i);
    for (size_t i = 0; i < q.size(); i++) {
        std::cout << q.front() << " ";
        q.pop();
    }
    std::cout << "\n";
}
`,
      line: 7,
      kind: 'wrong',
      shows: '1 2 \n',
      why: 'size shrinks with every pop while i grows. They meet in the middle: 2 < 2 is false.',
      fix: prog`
#include <iostream>
#include <queue>

int main() {
    std::queue<int> q;
    for (int i = 1; i <= 4; i++) q.push(i);
    while (!q.empty()) {
        std::cout << q.front() << " ";
        q.pop();
    }
    std::cout << "\n";
}
`,
      out: '1 2 3 4 \n',
    },
    walk: {
      code: prog`
#include <iostream>
#include <queue>

int main() {
    std::priority_queue<int> pq;
    for (int x : {3, 9, 5}) pq.push(x);
    for (int x : pq) std::cout << x << " ";
    std::cout << "\n";
}
`,
      line: 7,
      kind: 'compile',
      shows: 'main.cpp:7:18: error: no matching function for call to ‘begin(std::priority_queue<int>&)’',
      match: 'no matching function for call to ‘begin',
      why: 'The loop looks for begin and end, and an adapter has none: only its top can be seen. Pop the items one by one.',
      fix: prog`
#include <iostream>
#include <queue>

int main() {
    std::priority_queue<int> pq;
    for (int x : {3, 9, 5}) pq.push(x);
    while (!pq.empty()) {
        std::cout << pq.top() << " ";
        pq.pop();
    }
    std::cout << "\n";
}
`,
      out: '9 5 3 \n',
    },
    deadline: {
      code: prog`
#include <iostream>
#include <queue>
#include <string>

struct Task {
    int day;
    std::string what;
    bool operator<(const Task& other) const {
        return day < other.day;
    }
};

int main() {
    std::priority_queue<Task> tasks;
    tasks.push({5, "essay"});
    tasks.push({2, "form"});
    tasks.push({9, "project"});
    std::cout << tasks.top().what << "\n";
}
`,
      line: 9,
      kind: 'wrong',
      shows: 'project\n',
      why: 'On top is the task that comes last in the order, day 9. Turn the comparison round, so that a later day counts as less.',
      fix: prog`
#include <iostream>
#include <queue>
#include <string>

struct Task {
    int day;
    std::string what;
    bool operator<(const Task& other) const {
        return day > other.day;   // later means less urgent
    }
};

int main() {
    std::priority_queue<Task> tasks;
    tasks.push({5, "essay"});
    tasks.push({2, "form"});
    tasks.push({9, "project"});
    std::cout << tasks.top().what << "\n";
}
`,
      out: 'form\n',
    },
  },
  arrange: {
    binary: {
      before: '#include <iostream>\n#include <stack>\n\nint main() {\n    int n = 6;\n    std::stack<int> bits;',
      lines: [
        '    while (n > 0) {',
        '        bits.push({{n % 2|n / 2}});',
        '        n = {{n / 2|n % 2}};',
        '    }',
        '    while (!bits.empty()) {',
        '        std::cout << bits.{{top()|size()}};',
        '        bits.pop();',
        '    }',
      ],
      after: '    std::cout << "\\n";\n}',
      out: '110\n',
    },
    'min-heap': {
      before: '#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nint main() {\n    std::vector<int> v = {8, 1, 9, 4, 2};',
      lines: [
        '    std::priority_queue<int, std::vector<int>, {{std::greater<int>|std::less<int>}}> pq;',
        '    for (int x : v) pq.push(x);',
        '    for (int i = 0; i < 3; i++) {',
        '        std::cout << pq.top() << "\\n";',
        '        pq.{{pop()|size()}};',
        '    }',
      ],
      after: '}',
      out: '1\n2\n4\n',
    },
  },
  makes: {
    balanced: {
      starter: '#include <iostream>\n#include <stack>\n#include <string>\n\nint main() {\n    std::string text;\n    std::getline(std::cin, text);\n\n    // your code here\n}\n',
      idiom: 'Put the check into a function that returns early: `if (st.empty()) return false;`. No flag is needed then.',
    },
    'last-one': {
      starter: '#include <iostream>\n#include <queue>\n\nint main() {\n    int n, k;\n    std::cin >> n >> k;\n\n    // your code here\n}\n',
      idiom: '`while (q.size() > 1)` says exactly when to stop. A counter for the rounds would be one more thing to get wrong.',
    },
    doctor: {
      starter: '#include <iostream>\n#include <queue>\n\nint main() {\n    std::priority_queue<int> waiting;\n    for (int x; std::cin >> x; ) {\n        // your code here\n    }\n}\n',
      idiom: 'top and pop always go together, in this order. Many write them on two lines right below each other.',
    },
    kth: {
      starter: '#include <functional>\n#include <iostream>\n#include <queue>\n#include <vector>\n\nint main() {\n    size_t k;\n    std::cin >> k;\n\n    // your code here\n}\n',
      idiom: 'When all numbers are already in a vector, `std::nth_element` finds the k-th without a heap.',
    },
  },
}
export default pack
