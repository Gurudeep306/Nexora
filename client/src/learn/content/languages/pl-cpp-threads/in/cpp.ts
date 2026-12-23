import type { LangPack } from '../../pack'
import { prog } from '../../prog'

/*
 * Threads. Outputs and messages are recorded from real runs. Where the order
 * matters, a short sleep makes the bad moment come up every time.
 */
const pack: LangPack = {
  lang: 'cpp',
  animations: {
    'pl-cpp-thr-start': prog`
std::thread t(work, {=a}); // @start,both,wait
work({=b});                // @both,main
t.join();               // @wait
// both are done   @after
`,
    'pl-cpp-thr-race': prog`
// each thread does n++ once:
int r = n;      // @read
r = r + 1;      // @add
n = r;          // @write
// who runs: {=s}   @start,after
`,
    'pl-cpp-thr-lock': prog`
std::mutex m;   // @start
int n = 0;      // @start
// each thread:
{
  std::lock_guard g(m); // @lock,wait
  n++;          // @work
}               // @unlock
// who runs: {=s}   @after
`,
    'pl-cpp-thr-dead': prog`
std::mutex pen, ink;      // @start
// thread A
std::lock_guard a1(pen);  // @a1
std::lock_guard a2(ink);  // @a2
// thread B takes
// {=s}          @b1,b2
// and then?   @after
`,
  },
  syntax: {
    thread: [
      ['std::thread t(work, 3);', 'starts at once: work(3), beside you'],
      '\n',
      ['std::thread u(add, std::ref(sum));', 'arguments are copied; std::ref shares instead'],
      '\n',
      ['std::thread w([&] { sum2 = 5; });', 'a lambda works too'],
      '\n\n',
      ['t.join();', 'wait for t; every thread needs this'],
      '\nu.join();\nw.join();',
    ],
    shared: [
      ['int n = 0;', 'shared: both lambdas mean this one'],
      '\nauto click = [&n] {\n    ',
      ['int mine = 1;', 'not shared: each call has its own'],
      '\n    ',
      ['n += mine;', 'not safe: read, add, write'],
      '\n};\n',
      ['std::thread a(click), b(click);', 'two at once, on the same n'],
    ],
    lock: [
      ['std::mutex m;', 'one for all threads, next to what it protects'],
      '\n\nvoid add(int x) {\n    ',
      ['std::lock_guard lock(m);', 'waits for the mutex, then holds it'],
      '\n    total += x;\n',
      ['}', 'gives it back, on every way out'],
    ],
    atomic: [
      ['std::scoped_lock lock(pen, ink);', 'takes both, and never gets stuck halfway'],
      '\n\n',
      ['std::atomic<int> n = 0;', 'one number that threads may share without a lock'],
      '\n',
      ['n++;', 'one step; nobody can come between'],
      '\nint before = ',
      ['n.fetch_add(5)', 'adds 5, and gives back the old value'],
      ';',
    ],
  },
  bridge: {},
  labs: {
    order: {
      code: prog`
#include <chrono>
#include <iostream>
#include <thread>

int main() {
    std::thread t([] {
        std::this_thread::sleep_for(std::chrono::milliseconds(100));
        std::cout << "A ";
    });
    std::cout << "B ";
    t.join();
    std::cout << "C\n";
}
`,
      out: 'B A C\n',
    },
    lost: {
      code: prog`
#include <atomic>
#include <chrono>
#include <iostream>
#include <thread>

std::atomic<int> n = 0;

void click() {
    int r = n;
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    n = r + 1;
}

int main() {
    std::thread a(click), b(click);
    a.join();
    b.join();
    std::cout << n << "\n";
}
`,
      out: '1\n',
    },
    'free-again': {
      code: prog`
#include <iostream>
#include <mutex>

int main() {
    std::mutex m;
    {
        std::lock_guard lock(m);
    }
    if (m.try_lock()) {
        std::cout << "free\n";
        m.unlock();
    } else {
        std::cout << "taken\n";
    }
}
`,
      out: 'free\n',
    },
    atomic: {
      code: prog`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

int main() {
    std::atomic<int> n = 0;
    std::vector<std::thread> all;
    for (int i = 0; i < 4; i++)
        all.emplace_back([&n] { for (int k = 0; k < 10000; k++) n++; });
    for (auto& t : all) t.join();
    std::cout << n << "\n";
}
`,
      out: '40000\n',
    },
  },
  breaks: {
    'no-join': {
      code: prog`
#include <iostream>
#include <thread>

int main() {
    int sum = 0;
    std::thread t([&sum] { sum = 2 + 3; });
    std::cout << "started" << std::endl;
}
`,
      line: [7, 6],
      missing: true,
      kind: 'runtime',
      shows: 'started\nterminate called without an active exception',
      match: 'terminate called without an active exception',
      why: 't is destroyed at the brace, and nobody has waited for it. For a thread that is an error, and the program is ended.',
      fix: prog`
#include <iostream>
#include <thread>

int main() {
    int sum = 0;
    std::thread t([&sum] { sum = 2 + 3; });
    std::cout << "started" << std::endl;
    t.join();
}
`,
      out: 'started\n',
    },
    'too-soon': {
      code: prog`
#include <atomic>
#include <chrono>
#include <iostream>
#include <thread>

std::atomic<int> answer = 0;

void think() {
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    answer = 42;
}

int main() {
    std::thread t(think);
    std::cout << answer << "\n";
    t.join();
}
`,
      line: [15, 16],
      kind: 'wrong',
      shows: '0\n',
      why: 'main reads the answer while t is still thinking. Only after join is the work surely done.',
      fix: prog`
#include <atomic>
#include <chrono>
#include <iostream>
#include <thread>

std::atomic<int> answer = 0;

void think() {
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    answer = 42;
}

int main() {
    std::thread t(think);
    t.join();
    std::cout << answer << "\n";
}
`,
      out: '42\n',
    },
    'last-seat': {
      code: prog`
#include <atomic>
#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex m;
std::atomic<int> seats = 1;

void buy() {
    if (seats > 0) {
        std::this_thread::sleep_for(std::chrono::milliseconds(100));
        std::lock_guard lock(m);
        seats--;
    }
}

int main() {
    std::thread a(buy), b(buy);
    a.join();
    b.join();
    std::cout << seats << " seats left\n";
}
`,
      line: [13, 11],
      kind: 'wrong',
      shows: '-1 seats left\n',
      why: 'Both looked before anyone had locked, and both saw a free seat. The question and the change have to be under one lock.',
      fix: prog`
#include <atomic>
#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex m;
std::atomic<int> seats = 1;

void buy() {
    std::lock_guard lock(m);
    if (seats > 0) {
        std::this_thread::sleep_for(std::chrono::milliseconds(100));
        seats--;
    }
}

int main() {
    std::thread a(buy), b(buy);
    a.join();
    b.join();
    std::cout << seats << " seats left\n";
}
`,
      out: '0 seats left\n',
    },
    crossed: {
      code: prog`
#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex pen, ink;
int letters = 0;

void write(std::mutex& first, std::mutex& second) {
    std::lock_guard one(first);
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    std::lock_guard two(second);
    letters++;
}

int main() {
    std::thread a([] { write(pen, ink); });
    std::thread b([] { write(ink, pen); });
    a.join();
    b.join();
    std::cout << letters << " letters\n";
}
`,
      line: [18, 17, 12, 10],
      kind: 'forever',
      shows: '',
      why: 'a holds the pen and wants the ink, b holds the ink and wants the pen. Let both take them in the same order.',
      fix: prog`
#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>

std::mutex pen, ink;
int letters = 0;

void write(std::mutex& first, std::mutex& second) {
    std::lock_guard one(first);
    std::this_thread::sleep_for(std::chrono::milliseconds(100));
    std::lock_guard two(second);
    letters++;
}

int main() {
    std::thread a([] { write(pen, ink); });
    std::thread b([] { write(pen, ink); });
    a.join();
    b.join();
    std::cout << letters << " letters\n";
}
`,
      out: '2 letters\n',
    },
  },
  arrange: {
    'two-halves': {
      before: '#include <chrono>\n#include <iostream>\n#include <thread>\n\nvoid add(int from, int to, int& sum) {\n    std::this_thread::sleep_for(std::chrono::milliseconds(50));\n    for (int i = from; i <= to; i++) sum += i;\n}\n\nint main() {',
      lines: ['    int a = 0, b = 0;', '    std::thread t(add, 1, 50, {{std::ref(a)|a}});', '    add({{51|50}}, 100, b);\n    t.join();', '    std::cout << a + b << "\\n";'],
      after: '}',
      out: '5050\n',
    },
    add: {
      before: '#include <chrono>\n#include <iostream>\n#include <mutex>\n#include <thread>\n\nstd::mutex m;\nint total = 0;\n\nint slow(int x) {\n    std::this_thread::sleep_for(std::chrono::milliseconds(100));\n    return x;\n}\n\nvoid add(int x) {',
      lines: ['    std::lock_guard lock(m);', '    int old = slow(total);', '    total = old {{+|-}} x;', '}'],
      after: '\n\nint main() {\n    std::thread a(add, 5), b(add, 7);\n    a.join();\n    b.join();\n    std::cout << total << "\\n";\n}',
      out: '12\n',
    },
  },
  makes: {
    halves: {
      starter: '#include <iostream>\n#include <thread>\n#include <vector>\n\nvoid add(const std::vector<int>& v, size_t from, size_t to, int& sum) {\n    for (size_t i = from; i < to; i++) sum += v[i];\n}\n\nint main() {\n    std::vector<int> v;\n    for (int x; std::cin >> x; ) v.push_back(x);\n    int left = 0, right = 0;\n    // a thread adds the first half, main adds the rest\n    add(v, 0, 0, left);\n    std::cout << left << " " << right << " " << left + right << "\\n";\n}\n',
      idiom: 'With `std::jthread`, a forgotten join is impossible. For sums, `std::reduce` can share out the work itself.',
    },
    'count-words': {
      starter: '#include <iostream>\n#include <map>\n#include <string>\n#include <thread>\n#include <vector>\n\nusing Counts = std::map<std::string, int>;\n\nvoid count(const std::vector<std::string>& words, size_t from, size_t to, Counts& out) {\n    for (size_t i = from; i < to; i++) out[words[i]]++;\n}\n\nint main() {\n    std::vector<std::string> words;\n    for (std::string s; std::cin >> s; ) words.push_back(s);\n    size_t mid = words.size() / 2;\n    Counts one, two, total;\n    std::thread a(count, std::cref(words), 0, mid, std::ref(one));\n    std::thread b(count, std::cref(words), mid, words.size(), std::ref(two));\n    a.join();\n    b.join();\n    // put one and two together in total\n    for (const auto& [word, n] : total) std::cout << word << " " << n << "\\n";\n}\n',
      idiom: 'Split, work apart, put together: this pattern is called map and reduce. It needs no lock at all.',
    },
    shop: {
      starter: '#include <chrono>\n#include <iostream>\n#include <mutex>\n#include <thread>\n#include <vector>\n\nstd::mutex m;\nint money = 0, price = 0, refused = 0;\n\n// counting coins takes a while\nvoid slow() { std::this_thread::sleep_for(std::chrono::milliseconds(50)); }\n\nvoid pay() {\n    // look, count slowly, then take the money out\n    slow();\n}\n\nint main() {\n    int buyers;\n    std::cin >> money >> price >> buyers;\n    std::vector<std::thread> all;\n    for (int i = 0; i < buyers; i++) all.emplace_back(pay);\n    for (auto& t : all) t.join();\n    std::cout << money << " left, " << refused << " refused\\n";\n}\n',
      idiom: 'Put money and its mutex in one class, both private. Then no one can touch the money without the lock.',
    },
    primes: {
      starter: '#include <atomic>\n#include <iostream>\n#include <thread>\n#include <vector>\n\nbool prime(int x) {\n    for (int d = 2; d * d <= x; d++)\n        if (x % d == 0) return false;\n    return x > 1;\n}\n\nstd::atomic<int> next = 2;\nstd::atomic<int> found = 0;\n\nvoid work(int n) {\n    // take the next number, again and again, until n is reached\n    if (prime(n)) return;\n}\n\nint main() {\n    int n, threads;\n    std::cin >> n >> threads;\n    std::vector<std::thread> all;\n    for (int i = 0; i < threads; i++) all.emplace_back(work, n);\n    for (auto& t : all) t.join();\n    std::cout << found << "\\n";\n}\n',
      idiom: 'Taking the next piece is fairer than fixed halves: a thread with easy numbers simply takes more.',
    },
  },
}
export default pack
