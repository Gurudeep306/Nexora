#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

bool has(int x, long long rest) {
    rest -= val[x];
    if (L[x] == 0 && R[x] == 0) return rest == 0;
    return (L[x] && has(L[x], rest)) || (R[x] && has(R[x], rest));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    long long k;
    cin >> k;
    cout << (has(1, k) ? "YES" : "NO") << '\n';
    return 0;
}
