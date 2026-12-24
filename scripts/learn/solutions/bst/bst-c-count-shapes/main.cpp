#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007;
    int n;
    cin >> n;
    vector<long long> c(n + 1, 0);
    c[0] = 1;
    for (int m = 1; m <= n; m++)
        for (int r = 1; r <= m; r++)  // r is the root: r - 1 keys left, m - r keys right
            c[m] = (c[m] + c[r - 1] * c[m - r]) % MOD;
    cout << c[n] << '\n';
    return 0;
}
