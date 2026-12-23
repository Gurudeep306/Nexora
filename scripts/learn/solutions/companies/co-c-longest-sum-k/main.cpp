#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    unordered_map<long long, int> first;
    first.reserve(2 * n + 2);
    first[0] = -1;                                   // the empty prefix
    long long p = 0; int best = 0;
    for (int j = 0; j < n; j++) {
        long long x; cin >> x;
        p += x;
        auto it = first.find(p - k);
        if (it != first.end()) best = max(best, j - it->second);
        first.emplace(p, j);                         // keeps the earliest index only
    }
    cout << best << "\n";
}
