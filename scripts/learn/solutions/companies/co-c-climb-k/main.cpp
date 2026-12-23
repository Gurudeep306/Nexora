#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k; cin >> n >> k;
    const long long MOD = 1000000007;
    vector<long long> ways(n + 1, 0);
    ways[0] = 1;
    long long window = 1;                                  // ways[i-k .. i-1]
    for (int i = 1; i <= n; i++) {
        ways[i] = window;
        window = (window + ways[i]) % MOD;
        if (i - k >= 0) window = (window - ways[i - k] + MOD) % MOD;   // slide: drop the oldest
    }
    cout << ways[n] << "\n";
}
