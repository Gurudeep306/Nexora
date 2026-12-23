#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int best = 0;

int arm(int x) {
    if (x == 0) return 0;
    int la = arm(L[x]), ra = arm(R[x]);
    int a = (L[x] && val[L[x]] == val[x]) ? la + 1 : 0;
    int b = (R[x] && val[R[x]] == val[x]) ? ra + 1 : 0;
    best = max(best, a + b);
    return max(a, b);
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
