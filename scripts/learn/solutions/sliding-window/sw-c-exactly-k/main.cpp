#include <bits/stdc++.h>
using namespace std;

long long atMost(const vector<int>& a, int k, int m) {
    if (k <= 0) return 0;
    vector<int> cnt(m, 0);
    long long count = 0;
    int distinct = 0, l = 0;
    for (int r = 0; r < (int)a.size(); r++) {
        if (cnt[a[r]]++ == 0) distinct++;
        while (distinct > k) if (--cnt[a[l++]] == 0) distinct--;
        count += r - l + 1;
    }
    return count;
}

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
    int m = s.size();
    cout << atMost(a, k, m) - atMost(a, k - 1, m) << '\n';
}
