#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    // compress values to 0..n-1 so a plain array can hold the counts
    vector<int> sorted_ = a;
    sort(sorted_.begin(), sorted_.end());
    sorted_.erase(unique(sorted_.begin(), sorted_.end()), sorted_.end());
    for (auto& x : a) x = lower_bound(sorted_.begin(), sorted_.end(), x) - sorted_.begin();
    vector<int> cnt(sorted_.size(), 0);
    int distinct = 0;
    for (int i = 0; i < k; i++) if (cnt[a[i]]++ == 0) distinct++;
    string out = to_string(distinct);
    for (int r = k; r < n; r++) {
        if (cnt[a[r]]++ == 0) distinct++;            // a new value enters
        if (--cnt[a[r - k]] == 0) distinct--;        // the last copy of a value leaves
        out += ' ';
        out += to_string(distinct);
    }
    cout << out << '\n';
}
