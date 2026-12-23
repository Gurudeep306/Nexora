#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    unordered_set<int> seen;
    seen.reserve(2 * n);
    for (int x : a) {
        if (seen.count(x)) { cout << x << '\n'; return 0; }
        seen.insert(x);
    }
    cout << -1 << '\n';
}
