#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int cams = 0;

int state(int x) {
    if (x == 0) return 2;
    int a = state(L[x]), b = state(R[x]);
    if (a == 0 || b == 0) { cams++; return 1; }
    if (a == 1 || b == 1) return 2;
    return 0;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    if (state(1) == 0) cams++;
    cout << cams << '\n';
    return 0;
}
