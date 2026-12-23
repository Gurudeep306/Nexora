#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX / 4;

int n, k;
vector<ll> x, P, prv, cur;

ll cost(int j, int i) {                               // villages j..i-1 share an office at their median
    int m = (j + i - 1) / 2;
    return x[m] * (m - j) - (P[m] - P[j]) + (P[i] - P[m + 1]) - x[m] * (i - 1 - m);
}

void solve(int lo, int hi, int olo, int ohi) {
    if (lo > hi) return;
    int mid = (lo + hi) / 2, opt = olo;
    ll best = INF;
    for (int j = olo; j <= min(mid - 1, ohi); j++) {
        if (prv[j] >= INF) continue;
        ll c = prv[j] + cost(j, mid);
        if (c < best) best = c, opt = j;
    }
    cur[mid] = best;
    solve(lo, mid - 1, olo, opt);
    solve(mid + 1, hi, opt, ohi);
}

int main() {
    scanf("%d %d", &n, &k);
    x.resize(n);
    P.assign(n + 1, 0);
    for (int i = 0; i < n; i++) { scanf("%lld", &x[i]); P[i + 1] = P[i] + x[i]; }
    prv.assign(n + 1, INF);
    prv[0] = 0;
    for (int d = 0; d < k; d++) {
        cur.assign(n + 1, INF);
        solve(1, n, 0, n - 1);
        swap(prv, cur);
    }
    printf("%lld\n", prv[n]);
}
