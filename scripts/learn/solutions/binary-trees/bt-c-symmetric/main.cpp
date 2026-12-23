#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

bool mirror(int a, int b) {
    if (a == 0 || b == 0) return a == b;
    if (val[a] != val[b]) return false;
    return mirror(L[a], R[b]) && mirror(R[a], L[b]);
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    cout << (mirror(L[1], R[1]) ? "YES" : "NO") << '\n';
    return 0;
}
