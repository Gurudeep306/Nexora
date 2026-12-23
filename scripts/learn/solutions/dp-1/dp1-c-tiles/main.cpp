#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n; cin >> n;
    vector<long long> f(max(n + 1, 3));
    f[0] = 1; f[1] = 1; f[2] = 2;
    for (int i = 3; i <= n; i++) f[i] = (2 * f[i - 1] + f[i - 3]) % MOD;
    cout << f[n] << "\n";
}
