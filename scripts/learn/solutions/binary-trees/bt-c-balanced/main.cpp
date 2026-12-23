#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int check(int x) {
    if (x == 0) return 0;
    int a = check(L[x]), b = check(R[x]);
    if (a < 0 || b < 0 || abs(a - b) > 1) return -1;
    return 1 + max(a, b);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cout << (check(1) >= 0 ? "YES" : "NO") << '\n';
    return 0;
}
