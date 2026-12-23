#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int k; cin >> k;
    vector<vector<long long>> L(k);
    for (auto &l : L) { int m; cin >> m; l.resize(m); for (auto &x : l) cin >> x; }
    using T = tuple<long long, int, int>;                    // (value, list, position)
    priority_queue<T, vector<T>, greater<T>> h;
    for (int i = 0; i < k; i++) h.push({L[i][0], i, 0});     // every list's head
    string out;
    while (!h.empty()) {
        auto [v, i, p] = h.top(); h.pop();                   // the smallest head
        if (!out.empty()) out += ' ';
        out += to_string(v);
        if (p + 1 < (int)L[i].size()) h.push({L[i][p + 1], i, p + 1});   // its list's next value
    }
    cout << out << "\n";
}
