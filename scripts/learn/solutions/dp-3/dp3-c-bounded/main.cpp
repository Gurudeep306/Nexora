#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, W;
    scanf("%d %d", &n, &W);
    vector<ll> dp(W + 1, 0), old;
    vector<int> qs(W + 1);
    vector<ll> keys(W + 1);
    for (int t = 0; t < n; t++) {
        ll w, v, c;
        scanf("%lld %lld %lld", &w, &v, &c);
        old = dp;
        for (int r = 0; r < w && r <= W; r++) {      // one remainder class at a time
            int head = 0, tail = 0;                   // deque of (q, old[x] - q*v), keys decreasing
            for (ll q = 0, x = r; x <= W; q++, x += w) {
                ll key = old[x] - q * v;
                while (tail > head && keys[tail - 1] <= key) tail--;
                qs[tail] = q, keys[tail++] = key;
                while (qs[head] < q - c) head++;      // more than c copies away
                dp[x] = keys[head] + q * v;
            }
        }
    }
    printf("%lld\n", dp[W]);
}
