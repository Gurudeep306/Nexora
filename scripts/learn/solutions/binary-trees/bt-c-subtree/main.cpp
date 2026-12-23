#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int m;
vector<long long> val2;
vector<int> L2, R2;

bool same(int x, int y) {
    if (x == 0 || y == 0) return x == y;
    if (val[x] != val2[y]) return false;
    return same(L[x], L2[y]) && same(R[x], R2[y]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cin >> m;
    val2.assign(m + 1, 0);
    L2.assign(m + 1, 0);
    R2.assign(m + 1, 0);
    for (int i = 1; i <= m; i++) cin >> val2[i] >> L2[i] >> R2[i];
    bool found = false;
    for (int x = 1; x <= n && !found; x++)
        if (same(x, 1)) found = true;
    cout << (found ? "YES" : "NO") << '\n';
    return 0;
}
