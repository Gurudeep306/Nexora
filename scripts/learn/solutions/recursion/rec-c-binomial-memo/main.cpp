#include <bits/stdc++.h>
using namespace std;
const int MOD = 1000000007;
int M[1001][1001];

int C(int n, int k) {
    if (k == 0 || k == n) return 1;
    int &m = M[n][k];
    if (m != -1) return m;                              // shared by every question
    return m = (C(n - 1, k - 1) + C(n - 1, k)) % MOD;   // take it or leave it
}

int main() {
    memset(M, -1, sizeof M);
    int t;
    scanf("%d", &t);
    while (t--) {
        int n, k;
        scanf("%d %d", &n, &k);
        printf("%d\n", C(n, k));
    }
}
