#include <stdio.h>

#define N 3001
#define INF 4000000000000000000LL
typedef long long ll;
ll x[N], P[N], A[N], B[N], *prv = A, *cur = B;

static ll cost(int j, int i) {                        /* villages j..i-1 share an office at their median */
    int m = (j + i - 1) / 2;
    return x[m] * (m - j) - (P[m] - P[j]) + (P[i] - P[m + 1]) - x[m] * (i - 1 - m);
}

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
    solve(lo, mid - 1, olo, opt);
    solve(mid + 1, hi, opt, ohi);
}

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    for (int i = 0; i < n; i++) { scanf("%lld", &x[i]); P[i + 1] = P[i] + x[i]; }
    for (int i = 0; i <= n; i++) prv[i] = INF;
    prv[0] = 0;
    for (int d = 0; d < k; d++) {
        for (int i = 0; i <= n; i++) cur[i] = INF;
        solve(1, n, 0, n - 1);
        ll *t = prv; prv = cur; cur = t;
    }
    printf("%lld\n", prv[n]);
    return 0;
}
