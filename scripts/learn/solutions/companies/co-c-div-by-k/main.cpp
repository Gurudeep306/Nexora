#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; long long k; cin >> n >> k;
    vector<long long> seen(k, 0);
    seen[0] = 1;                                     // the empty prefix
    long long p = 0, ans = 0;
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        p = ((p + x) % k + k) % k;                   // keep the remainder in [0, k)
        ans += seen[p];                              // earlier prefixes with the same remainder
        seen[p]++;
    }
    cout << ans << "\n";
}
