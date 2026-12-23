#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> s = a;
    sort(s.begin(), s.end());
    s.erase(unique(s.begin(), s.end()), s.end());
    for (auto& x : a) x = lower_bound(s.begin(), s.end(), x) - s.begin();
    long long total = 1LL * n * (n + 1) / 2, few = 0;    // few = subarrays with at most k-1 distinct
    if (k > 1) {
        vector<int> cnt(s.size(), 0);
        int distinct = 0, l = 0;
        for (int r = 0; r < n; r++) {
            if (cnt[a[r]]++ == 0) distinct++;
            while (distinct > k - 1) if (--cnt[a[l++]] == 0) distinct--;
            few += r - l + 1;
        }
    }
    cout << total - few << '\n';
}
