#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

const long long MOD = 1000000007LL;
long long total = 0;

void walk(int x, long long num) {
    num = (num * 10 + val[x]) % MOD;
    if (L[x] == 0 && R[x] == 0) { total = (total + num) % MOD; return; }
    if (L[x]) walk(L[x], num);
    if (R[x]) walk(R[x], num);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    walk(1, 0);
    cout << total << '\n';
    return 0;
}
