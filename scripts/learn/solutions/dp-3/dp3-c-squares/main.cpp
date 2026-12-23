#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
const ll INF = LLONG_MAX / 4;

int n, g;
vector<ll> P, prv, cur;

ll cost(int j, int i) { ll s = P[i] - P[j]; return s * s; }   // one day doing tasks j..i-1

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
    solve(lo, mid - 1, olo, opt);                     // the best split never moves left
    solve(mid + 1, hi, opt, ohi);
}

int main() {
    scanf("%d %d", &n, &g);
    P.assign(n + 1, 0);
    for (int i = 1; i <= n; i++) { ll t; scanf("%lld", &t); P[i] = P[i - 1] + t; }
    prv.assign(n + 1, INF);
    prv[0] = 0;
    for (int d = 0; d < g; d++) {
        cur.assign(n + 1, INF);
        solve(1, n, 0, n - 1);
        swap(prv, cur);
    }
    printf("%lld\n", prv[n]);
}
