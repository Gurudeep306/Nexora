#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> cnt(k + 1, 0);
    int have = 0, l = 0, best = n + 1;
    for (int r = 0; r < n; r++) {
        if (a[r] <= k && cnt[a[r]]++ == 0) have++;
        while (have == k) {                          // 1..k all inside: record, then shrink
            best = min(best, r - l + 1);
            if (a[l] <= k && --cnt[a[l]] == 0) have--;
            l++;
        }
    }
    cout << (best > n ? -1 : best) << '\n';
}
