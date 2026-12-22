// Prints "<fact>\t<result>" for every fact in compare-data.ts that a run can show.
#include <algorithm>
#include <format>
#include <functional>
#include <iostream>
#include <ranges>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

int add(int a, int b) { return a + b; }
int hi(int n = 1) { return n; }
std::pair<int, int> two(int a, int b) { return {a, b}; }
void change(int n) { n = 9; (void)n; }
int fact(int n) { return n == 0 ? 1 : n * fact(n - 1); }
int depth(int n) { return n == 0 ? 0 : 1 + depth(n - 1); }
int twice(int x) { return x * 2; }
template <class T> void out(const char *k, T v) { std::cout << k << "\t" << v << "\n"; }
template <class R> void all(const char *k, R &&r) {
  std::cout << k << "\t";
  bool first = true;
  for (auto v : r) { std::cout << (first ? "" : " ") << v; first = false; }
  std::cout << "\n";
}

int main() {
  int n;
  std::cin >> n;
  out("readnum", n);
  std::cout << "print\t";
  std::cout << "Hi\n";
  {
    int x = 5;
    out("make", x);
    x = 6;
    out("change", x);
  }
  out("divide", 7 / 2);
  out("remainder", -7 % 3);
  {
    std::string s = "नमस्ते";
    out("length", s.length());
    std::string a = "ab", b = "cd";
    out("join", a + b);
    double x = 3.14159;
    out("decimals", std::format("{:.2f}", x));
  }
  {
    bool a = true, b = false;
    out("and", (a && b) ? "true" : "false");
    int x = 0;
    if (x) out("zero", "counts as true");
    else out("zero", "counts as false");
  }
  {
    std::string a = "hi", b = "hi";
    out("sametext", (a == b) ? "true" : "false");
  }
  bool ok = true;
  {
    int x = 2;
    if (x > 5) out("chain", "first");
    else if (x > 1) out("chain", "second");
    out("pick", ok ? 1 : 0);
    int ran = 0;
    switch (n - 41) {
      case 1:
        ran++;
        [[fallthrough]];
      case 2:
        ran++;
    }
    out("fall", ran == 2 ? "runs both cases" : "runs one case");
  }
  {
    std::vector<int> r;
    for (int i = 0; i < 3; i++) r.push_back(i);
    all("count", r);
    r.clear();
    int x = 2;
    while (x > 0) r.push_back(x--);
    all("while", r);
    r.clear();
    std::vector<int> a = {5, 6};
    for (int v : a) r.push_back(v);
    all("walk", r);
  }
  out("define", add(2, 3));
  out("default", hi());
  {
    auto [a, b] = two(1, 2);
    all("two", std::vector<int>{a, b});
  }
  {
    int x = 1;
    if (ok) { int x = 2; (void)x; }
    out("shadow", x);
  }
  {
    std::vector<int> a = {1, 2}, b;
    b = a;
    b[0] = 9;
    out("alias", a[0] == 9 ? "yes, it is one list" : "no, b is a copy");
    int m = 1;
    change(m);
    out("param", m);
  }
  out("self", fact(5));
  out("deep", depth(5000));
  {
    auto f = [](int x) { return x + 1; };
    out("anon", f(2));
    std::vector<std::function<int()>> fs;
    for (int i = 0; i < 3; i++) fs.push_back([i] { return i; });
    std::vector<int> r;
    for (auto &g : fs) r.push_back(g());
    all("remember", r);
  }
  {
    std::vector<int> a = {1, 2};
    a.push_back(3);
    all("add", a);
    std::string s = "hello";
    out("slice", s.substr(1, 3));
    s[0] = 'J';
    out("setchar", s);
  }
  {
    std::unordered_map<std::string, int> m;
    m["a"] = 1;
    out("put", m["a"]);
    int v = m["z"];
    out("missing", std::to_string(v) + (m.size() == 2 ? ", and the key is added" : ""));
  }
  {
    std::vector<int> a = {1, 2, 3};
    all("double", a | std::views::transform(twice));
    a = {10, 9, 1};
    std::ranges::sort(a);
    all("sort", a);
  }
}
