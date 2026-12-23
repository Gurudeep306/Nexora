#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int countGood(int x, long long best) {
    if (x == 0) return 0;
    int good = val[x] >= best ? 1 : 0;
    long long b2 = max(best, val[x]);
    return good + countGood(L[x], b2) + countGood(R[x], b2);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cout << countGood(1, LLONG_MIN) << '\n';
    return 0;
}
