import type { PackSolutions } from '../../pack'
import { prog } from '../../prog'

const solutions: PackSolutions = {
  halves: prog`
#include <iostream>
#include <thread>
#include <vector>

void add(const std::vector<int>& v, size_t from, size_t to, int& sum) {
    for (size_t i = from; i < to; i++) sum += v[i];
}

int main() {
    std::vector<int> v;
    for (int x; std::cin >> x; ) v.push_back(x);
    int left = 0, right = 0;
    size_t mid = v.size() / 2;
    std::thread t(add, std::cref(v), 0, mid, std::ref(left));
    add(v, mid, v.size(), right);
    t.join();
    std::cout << left << " " << right << " " << left + right << "\n";
}
`,
  'count-words': prog`
#include <iostream>
#include <map>
#include <string>
#include <thread>
#include <vector>

using Counts = std::map<std::string, int>;

void count(const std::vector<std::string>& words, size_t from, size_t to, Counts& out) {
    for (size_t i = from; i < to; i++) out[words[i]]++;
}

int main() {
    std::vector<std::string> words;
    for (std::string s; std::cin >> s; ) words.push_back(s);
    size_t mid = words.size() / 2;
    Counts one, two, total;
    std::thread a(count, std::cref(words), 0, mid, std::ref(one));
    std::thread b(count, std::cref(words), mid, words.size(), std::ref(two));
    a.join();
    b.join();
    for (const auto& [word, n] : one) total[word] += n;
    for (const auto& [word, n] : two) total[word] += n;
    for (const auto& [word, n] : total) std::cout << word << " " << n << "\n";
}
`,
  shop: prog`
#include <chrono>
#include <iostream>
#include <mutex>
#include <thread>
#include <vector>

std::mutex m;
int money = 0, price = 0, refused = 0;

// counting coins takes a while
void slow() { std::this_thread::sleep_for(std::chrono::milliseconds(50)); }

void pay() {
    std::lock_guard lock(m);
    int now = money;
    if (now < price) {
        refused++;
        return;
    }
    slow();
    money = now - price;
}

int main() {
    int buyers;
    std::cin >> money >> price >> buyers;
    std::vector<std::thread> all;
    for (int i = 0; i < buyers; i++) all.emplace_back(pay);
    for (auto& t : all) t.join();
    std::cout << money << " left, " << refused << " refused\n";
}
`,
  primes: prog`
#include <atomic>
#include <iostream>
#include <thread>
#include <vector>

bool prime(int x) {
    for (int d = 2; d * d <= x; d++)
        if (x % d == 0) return false;
    return x > 1;
}

std::atomic<int> next = 2;
std::atomic<int> found = 0;

void work(int n) {
    for (int x = next++; x < n; x = next++)
        if (prime(x)) found++;
}

int main() {
    int n, threads;
    std::cin >> n >> threads;
    std::vector<std::thread> all;
    for (int i = 0; i < threads; i++) all.emplace_back(work, n);
    for (auto& t : all) t.join();
    std::cout << found << "\n";
}
`,
}
export default solutions
