#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> cnt(100001, 0);
    int distinct = 0;
    long long s = 0, best = -1;
    for (int r = 0; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;
        s += a[r];
        if (r >= k) {
            if (--cnt[a[r - k]] == 0) distinct--;
            s -= a[r - k];
        }
        if (r >= k - 1 && distinct == k) best = max(best, s);   // all k values differ
    }
    cout << best << '\n';
}
