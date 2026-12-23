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
    long long x, y;
    cin >> x >> y;
    vector<int> par(n + 1, 0), dep(n + 1, 0), st = {1};
    while (!st.empty()) {
        int u = st.back();
        st.pop_back();
        for (int c : {L[u], R[u]})
            if (c) { par[c] = u; dep[c] = dep[u] + 1; st.push_back(c); }
    }
    int a = 0, b = 0;
    for (int i = 1; i <= n; i++) {
        if (val[i] == x) a = i;
        if (val[i] == y) b = i;
    }
    cout << (dep[a] == dep[b] && par[a] != par[b] ? "YES" : "NO") << '\n';
    return 0;
}
