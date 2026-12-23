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
        int x;
        cin >> x;
        p += x;
        if (p >= k) ans += cnt[p - k];            // earlier prefixes exactly k lower
        cnt[p]++;
    }
    cout << ans << '\n';
}
