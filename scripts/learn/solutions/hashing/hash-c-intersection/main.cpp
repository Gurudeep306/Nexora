#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n;
    unordered_set<long long> A;
    A.reserve(2 * n);
    for (int i = 0; i < n; i++) { long long x; cin >> x; A.insert(x); }
    cin >> m;
    set<long long> common;
    for (int i = 0; i < m; i++) { long long x; cin >> x; if (A.count(x)) common.insert(x); }
    if (common.empty()) { cout << "EMPTY\n"; return 0; }
    bool first = true;
    for (long long x : common) { cout << (first ? "" : " ") << x; first = false; }
    cout << '\n';
}
