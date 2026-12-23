#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    int q; cin >> q;
    string out;
    while (q--) {
        long long x; cin >> x;
        int lo = 0, hi = n;                       // before lo: < x; from hi: >= x
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (a[mid] < x) lo = mid + 1; else hi = mid;
        }
        out += to_string(lo) + "\n";
    }
    cout << out;
}
