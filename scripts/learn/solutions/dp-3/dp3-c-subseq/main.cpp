#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> a(n), dp(n);
    for (auto& x : a) scanf("%lld", &x);
    deque<int> dq;
    ll best = LLONG_MIN;
    for (int i = 0; i < n; i++) {
        while (!dq.empty() && dq.front() < i - k) dq.pop_front();
        dp[i] = a[i] + max(0LL, dq.empty() ? 0 : dp[dq.front()]);   // extend the best, or start at i
        while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();
        dq.push_back(i);
        best = max(best, dp[i]);
    }
    printf("%lld\n", best);
}
