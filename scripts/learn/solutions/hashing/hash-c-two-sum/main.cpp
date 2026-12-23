#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long t;
    cin >> n >> t;
    unordered_map<long long, int> pos;
    pos.reserve(2 * n);
    for (int j = 0; j < n; j++) {
        long long x;
        cin >> x;
        auto it = pos.find(t - x);
        if (it != pos.end()) { cout << it->second << ' ' << j << '\n'; return 0; }
        pos.emplace(x, j);                 // emplace keeps the first index if x is already there
    }
    cout << -1 << '\n';
}
