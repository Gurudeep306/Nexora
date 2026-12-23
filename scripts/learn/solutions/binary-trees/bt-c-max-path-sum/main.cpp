#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

long long best = LLONG_MIN;

long long arm(int x) {
    if (x == 0) return 0;
    long long a = max(0LL, arm(L[x])), b = max(0LL, arm(R[x]));
    best = max(best, val[x] + a + b);
    return val[x] + max(a, b);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    arm(1);
    cout << best << '\n';
    return 0;
}
