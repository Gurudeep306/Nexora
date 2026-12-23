#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n; cin >> n;
    long long prev2 = 1, prev1 = 1;          // ways[0], ways[1]
    for (int i = 2; i <= n; i++) {
        long long cur = (prev1 + prev2) % MOD;   // last move was 1 or 2 steps
        prev2 = prev1; prev1 = cur;
    }
    cout << prev1 << "\n";
}
