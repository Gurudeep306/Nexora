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
    const int OFF = 1000;
    vector<long long> seen(2 * OFF + 1);
    vector<bool> has(2 * OFF + 1, false);
    vector<pair<int, int>> q = {{1, OFF}};
    for (size_t h = 0; h < q.size(); h++) {
        auto [x, c] = q[h];
        if (!has[c]){ seen[c] = val[x]; has[c] = true; }
        if (L[x]) q.push_back({L[x], c - 1});
        if (R[x]) q.push_back({R[x], c + 1});
    }
    bool firstOut = true;
    for (int c = 0; c <= 2 * OFF; c++)
        if (has[c]) { cout << (firstOut ? "" : " ") << seen[c]; firstOut = false; }
    cout << '\n';
    return 0;
}
