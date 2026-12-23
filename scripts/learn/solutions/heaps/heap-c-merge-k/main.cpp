#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int k;
    cin >> k;
    vector<vector<long long>> L(k);
    for (auto& l : L) {
        int m;
        cin >> m;
        l.resize(m);
        for (auto& x : l) cin >> x;
    }
    using E = tuple<long long, int, int>;            // value, list, position
    priority_queue<E, vector<E>, greater<E>> h;
    for (int i = 0; i < k; i++)
        if (!L[i].empty()) h.push({L[i][0], i, 0});
    string out;
    while (!h.empty()) {
        auto [v, i, j] = h.top();
        h.pop();
        out += (out.empty() ? "" : " ") + to_string(v);
        if (j + 1 < (int)L[i].size()) h.push({L[i][j + 1], i, j + 1});   // the same list moves on
    }
    cout << out << "\n";
}
