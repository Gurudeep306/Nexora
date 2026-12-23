#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
typedef __int128 L;

int main() {
    int n;
    ll a, b, c;
    scanf("%d %lld %lld %lld", &n, &a, &b, &c);
    vector<ll> M = {0}, Bl = {0};                     // line of j = 0: y = 0
    size_t head = 0;
    ll S = 0, dp = 0;
    for (int i = 0; i < n; i++) {
        ll x;
        scanf("%lld", &x);
        S += x;
        while (head + 1 < M.size() && M[head + 1] * S + Bl[head + 1] >= M[head] * S + Bl[head]) head++;
        dp = M[head] * S + Bl[head] + a * S * S + b * S + c;   // the highest line at x = S
        ll m = -2 * a * S, bb = dp + a * S * S - b * S;
        while (M.size() - head >= 2) {                // drop the last line if it is never on top
            size_t k = M.size();
            ll m1 = M[k - 2], b1 = Bl[k - 2], m2 = M[k - 1], b2 = Bl[k - 1];
            if ((L)(bb - b1) * (m2 - m1) >= (L)(b2 - b1) * (m - m1)) M.pop_back(), Bl.pop_back();
            else break;
        }
        M.push_back(m), Bl.push_back(bb);
    }
    printf("%lld\n", dp);
}
