#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    vector<pair<int, unsigned long long>> cur = {{1, 0}};
    unsigned long long best = 0;
    while (!cur.empty()) {
        unsigned long long first = cur.front().second;
        best = max(best, cur.back().second - first + 1);
        vector<pair<int, unsigned long long>> nxt;
        for (auto [x, s] : cur) {
            s -= first;
            if (L[x]) nxt.push_back({L[x], 2 * s});
            if (R[x]) nxt.push_back({R[x], 2 * s + 1});
        }
        cur.swap(nxt);
    }
    cout << best << '\n';
    return 0;
}
