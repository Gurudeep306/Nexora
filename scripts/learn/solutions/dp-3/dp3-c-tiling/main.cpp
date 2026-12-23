#include <bits/stdc++.h>
using namespace std;
const long long MOD = 1000000007;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    int P = 1 << n;
    vector<long long> cur(P, 0), nxt(P);
    cur[0] = 1;
    for (int c = 0; c < m; c++)
        for (int r = 0; r < n; r++) {
            fill(nxt.begin(), nxt.end(), 0);
            int bit = 1 << r;
            for (int p = 0; p < P; p++) {
                long long w = cur[p];
                if (!w) continue;
                if (p & bit) { nxt[p ^ bit] = (nxt[p ^ bit] + w) % MOD; continue; }   // already covered
                nxt[p | bit] = (nxt[p | bit] + w) % MOD;                           // lay it flat
                if (r + 1 < n && !(p & bit << 1))
                    nxt[p | bit << 1] = (nxt[p | bit << 1] + w) % MOD;             // stand it up
            }
            swap(cur, nxt);
        }
    printf("%lld\n", cur[0]);
}
