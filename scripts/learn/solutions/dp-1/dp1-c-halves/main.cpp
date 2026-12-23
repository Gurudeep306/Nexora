#include <bits/stdc++.h>
using namespace std;

unordered_map<long long, long long> memo;

long long f(long long k) {
    if (k == 0) return 1;
    auto it = memo.find(k);
    if (it != memo.end()) return it->second;
    long long v = f(k / 2) + f(k / 3);
    memo[k] = v;
    return v;
}

int main() {
    long long n; cin >> n;
    cout << f(n) << "\n";
}
