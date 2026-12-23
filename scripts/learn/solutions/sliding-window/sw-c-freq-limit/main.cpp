#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> s = a;                               // compress values to 0..m-1
    sort(s.begin(), s.end());
    s.erase(unique(s.begin(), s.end()), s.end());
    for (auto& x : a) x = lower_bound(s.begin(), s.end(), x) - s.begin();
    vector<int> cnt(s.size(), 0);
    int l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        cnt[a[r]]++;
        while (cnt[a[r]] > k) cnt[a[l++]]--;         // only a[r] can be over the limit
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
