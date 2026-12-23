#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n; cin >> n;
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
        for (int f = 1; f <= 6 && f <= i; f++)          // the last throw showed f
            ways[i] = (ways[i] + ways[i - f]) % MOD;
    cout << ways[n] << "\n";
}
