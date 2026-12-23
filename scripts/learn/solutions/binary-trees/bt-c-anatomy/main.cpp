#include <bits/stdc++.h>
using namespace std;

// node i: value val[i], children L[i] and R[i] (0 = none); node 1 is the root
int n;
vector<long long> val;
vector<int> L, R;

int height(int x) {
    if (x == 0) return 0;
    return 1 + max(height(L[x]), height(R[x]));
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    cin >> n;
    val.assign(n + 1, 0);
    L.assign(n + 1, 0);
    R.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) cin >> val[i] >> L[i] >> R[i];
    int leaves = 0;
    for (int i = 1; i <= n; i++)
        if (L[i] == 0 && R[i] == 0) leaves++;
    cout << leaves << ' ' << n - leaves << ' ' << height(1) << '\n';
    return 0;
}
