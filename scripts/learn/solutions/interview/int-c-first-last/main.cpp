#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    vector<long long> a(n);
    for (auto& v : a) cin >> v;
    cin >> q;
    string out;
    while (q--) {
        long long x;
        cin >> x;
        int lo = lower_bound(a.begin(), a.end(), x) - a.begin();   // first a[i] >= x
        int hi = upper_bound(a.begin(), a.end(), x) - a.begin();   // first a[i] >  x
        out += lo < hi ? to_string(lo) + " " + to_string(hi - 1) + "\n" : "-1 -1\n";
    }
    cout << out;
}
