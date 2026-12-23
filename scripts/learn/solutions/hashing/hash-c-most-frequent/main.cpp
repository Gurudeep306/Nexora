#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    unordered_map<long long, int> cnt;
    cnt.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; cnt[x]++; }
    long long best = 0; int bc = 0;
    for (auto& [v, c] : cnt)
        if (c > bc || (c == bc && v < best)) { best = v; bc = c; }
    cout << best << '\n';
}
