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
    long long hi = LLONG_MIN;
    for (int i = 0; i < k; i++) { h.push({L[i][0], i, 0}); hi = max(hi, L[i][0]); }
    long long bl = 0, bh = 0;
    bool have = false;
    while (true) {
        auto [lo, i, j] = h.top();
        h.pop();
        if (!have || hi - lo < bh - bl || (hi - lo == bh - bl && lo < bl)) { bl = lo; bh = hi; have = true; }
        if (j + 1 == (int)L[i].size()) break;        // the bottom cannot rise any more
        h.push({L[i][j + 1], i, j + 1});
        hi = max(hi, L[i][j + 1]);
    }
    cout << bl << " " << bh << "\n";
}
