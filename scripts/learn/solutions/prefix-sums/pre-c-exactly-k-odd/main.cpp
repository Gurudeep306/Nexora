#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> cnt(n + 1, 0);
    cnt[0] = 1;
    int p = 0;
    long long ans = 0;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        p += x & 1;                                 // odd counts as 1, even as 0
        if (p >= k) ans += cnt[p - k];
        cnt[p]++;
    }
    cout << ans << '\n';
}
