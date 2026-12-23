#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

pair<long long, long long> go(int x) {
    if (x == 0) return {0, 0};
    auto [lt, ls] = go(L[x]);
    auto [rt, rs] = go(R[x]);
    long long take = val[x] + ls + rs;
    long long skip = max(lt, ls) + max(rt, rs);
    return {take, skip};
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    auto [t, s] = go(1);
    cout << max(t, s) << '\n';
    return 0;
}
