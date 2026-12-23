#include <bits/stdc++.h>
using namespace std;
typedef long long ll;
typedef __int128 L;

int main() {
    int n;
    ll C;
    scanf("%d %lld", &n, &C);
    vector<ll> h(n), M(n), B(n), dp(n, 0);
    for (auto& x : h) scanf("%lld", &x);
    vector<int> hull;                                 // lower hull, slopes falling
    size_t head = 0;
    M[0] = -2 * h[0], B[0] = h[0] * h[0];
    hull.push_back(0);
    auto at = [&](int j, ll x) { return M[j] * x + B[j]; };
    for (int i = 1; i < n; i++) {
        ll x = h[i];
        while (head + 1 < hull.size() && at(hull[head + 1], x) <= at(hull[head], x)) head++;
        dp[i] = x * x + C + at(hull[head], x);        // the lowest line at x = h[i]
        M[i] = -2 * x, B[i] = dp[i] + x * x;
        while (hull.size() - head >= 2) {             // drop the last line if it is never lowest
            int a = hull[hull.size() - 2], b = hull.back();
            if ((L)(B[i] - B[a]) * (M[a] - M[b]) <= (L)(B[b] - B[a]) * (M[a] - M[i])) hull.pop_back();
            else break;
        }
        hull.push_back(i);
    }
    printf("%lld\n", dp[n - 1]);
}
