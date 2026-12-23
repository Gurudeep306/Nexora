#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    long long n;
    cin >> n;
    long long c[2][3] = {{1, 0, 0}, {0, 0, 0}};          // [A so far][L at the end]
    for (long long d = 0; d < n; d++) {
        long long nc[2][3] = {};
        for (int a = 0; a < 2; a++)
            for (int l = 0; l < 3; l++) {
                long long v = c[a][l];
                if (!v) continue;
                nc[a][0] = (nc[a][0] + v) % MOD;                         // P
                if (a == 0) nc[1][0] = (nc[1][0] + v) % MOD;             // A
                if (l < 2) nc[a][l + 1] = (nc[a][l + 1] + v) % MOD;      // L
            }
        memcpy(c, nc, sizeof c);
    }
    long long total = 0;
    for (int a = 0; a < 2; a++) for (int l = 0; l < 3; l++) total += c[a][l];
    cout << total % MOD << "\n";
}
