#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<int> adj(n, 0);
    for (int e = 0; e < m; e++) {
        int a, b;
        scanf("%d %d", &a, &b);
        a--, b--;
        adj[a] |= 1 << b, adj[b] |= 1 << a;
    }
    int FULL = 1 << n;
    vector<char> ok(FULL, 0);
    ok[0] = 1;
    for (int S = 1; S < FULL; S++) {
        int i = __builtin_ctz(S), rest = S & (S - 1);
        ok[S] = ok[rest] && (adj[i] & rest) == rest;     // i knows everyone else in S
    }
    vector<int> best(FULL, n + 1);
    best[0] = 0;
    for (int S = 1; S < FULL; S++) {
        int low = S & -S, rest = S ^ low;
        for (int sub = rest;; sub = (sub - 1) & rest) {  // the group of the lowest student
            int g = sub | low;
            if (ok[g]) best[S] = min(best[S], best[S ^ g] + 1);
            if (sub == 0) break;
        }
    }
    printf("%d\n", best[FULL - 1]);
}
