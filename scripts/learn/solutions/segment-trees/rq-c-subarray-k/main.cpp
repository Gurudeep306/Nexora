#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    unordered_map<long long, long long> seen;     // prefix sum -> how many times so far
    seen.reserve(2 * n + 1);
    seen[0] = 1;
    long long p = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        p += x;
        auto it = seen.find(p - k);
        if (it != seen.end()) ans += it->second;  // count first,
        seen[p]++;                                // then add this prefix
    }
    cout << ans << '\n';
}
