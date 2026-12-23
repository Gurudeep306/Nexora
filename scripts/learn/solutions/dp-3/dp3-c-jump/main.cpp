#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> a(n), dp(n);
    for (auto& x : a) scanf("%lld", &x);
    deque<int> dq;                                    // dp values decrease from front to back
    dp[0] = a[0];
    dq.push_back(0);
    for (int i = 1; i < n; i++) {
        while (dq.front() < i - k) dq.pop_front();    // too far back to reach i
        dp[i] = a[i] + dp[dq.front()];
        while (!dq.empty() && dp[dq.back()] <= dp[i]) dq.pop_back();   // i is newer and as good
        dq.push_back(i);
    }
    printf("%lld\n", dp[n - 1]);
}
