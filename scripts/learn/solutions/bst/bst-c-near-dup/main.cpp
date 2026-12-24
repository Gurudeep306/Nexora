#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k, t;
    cin >> n >> k >> t;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    set<long long> win;
    for (int i = 0; i < n; i++) {
        auto it = win.lower_bound(a[i] - t);  // smallest kept value >= a[i] - t
        if (it != win.end() && *it <= a[i] + t) { cout << "YES\n"; return 0; }
        win.insert(a[i]);
        if (i >= k) win.erase(a[i - k]);
    }
    cout << "NO\n";
    return 0;
}
