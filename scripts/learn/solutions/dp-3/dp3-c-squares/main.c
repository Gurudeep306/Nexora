#include <stdio.h>

#define N 3001
#define INF 4000000000000000000LL
typedef long long ll;
ll P[N], A[N], B[N], *prv = A, *cur = B;

static ll cost(int j, int i) { ll s = P[i] - P[j]; return s * s; }   /* one day doing tasks j..i-1 */

static void solve(int lo, int hi, int olo, int ohi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = olo, top = mid - 1 < ohi ? mid - 1 : ohi;
    ll best = INF;
    for (int j = olo; j <= top; j++) {
        if (prv[j] >= INF) continue;
        ll c = prv[j] + cost(j, mid);
        if (c < best) { best = c; opt = j; }
    }
    cur[mid] = best;
    solve(lo, mid - 1, olo, opt);                     /* the best split never moves left */
    solve(mid + 1, hi, opt, ohi);
}

int main(void) {
    int n, g;
    scanf("%d %d", &n, &g);
    for (int i = 1; i <= n; i++) { ll t; scanf("%lld", &t); P[i] = P[i - 1] + t; }
    for (int i = 0; i <= n; i++) prv[i] = INF;
    prv[0] = 0;
    for (int d = 0; d < g; d++) {
        for (int i = 0; i <= n; i++) cur[i] = INF;
        solve(1, n, 0, n - 1);
        ll *t = prv; prv = cur; cur = t;
    }
    printf("%lld\n", prv[n]);
    return 0;
}
