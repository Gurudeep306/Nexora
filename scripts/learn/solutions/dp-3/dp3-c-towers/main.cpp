#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<ll> c(n), dp(n);
    for (auto& x : c) scanf("%lld", &x);
    deque<int> dq;                                    // dp values increase from front to back
    for (int i = 0; i < n; i++) {
        while (!dq.empty() && dq.front() < i - k) dq.pop_front();
        dp[i] = c[i] + (i < k ? 0 : dp[dq.front()]);  // first tower, or after the cheapest in reach
        while (!dq.empty() && dp[dq.back()] >= dp[i]) dq.pop_back();
        dq.push_back(i);
    }
    printf("%lld\n", *min_element(dp.end() - k, dp.end()));   // the last tower is in the last k
}
