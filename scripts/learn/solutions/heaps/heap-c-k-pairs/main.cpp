#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m, k;
    cin >> n >> m >> k;
    vector<long long> a(n), b(m);
    for (auto& x : a) cin >> x;
    for (auto& x : b) cin >> x;
    using E = tuple<long long, int, int>;            // sum, i, j
    priority_queue<E, vector<E>, greater<E>> h;
    for (int i = 0; i < n; i++) h.push({a[i] + b[0], i, 0});   // one front per row
    string out;
    for (int t = 0; t < k; t++) {
        auto [s, i, j] = h.top();
        h.pop();
        out += (t ? " " : "") + to_string(s);
        if (j + 1 < m) h.push({a[i] + b[j + 1], i, j + 1});
    }
    cout << out << "\n";
}
