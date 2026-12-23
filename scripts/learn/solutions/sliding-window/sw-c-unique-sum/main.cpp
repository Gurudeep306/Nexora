#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<char> in(10001, 0);
    long long s = 0, best = 0;
    int l = 0;
    for (int r = 0; r < n; r++) {
        while (in[a[r]]) { in[a[l]] = 0; s -= a[l]; l++; }   // drop until the old copy leaves
        in[a[r]] = 1;
        s += a[r];
        best = max(best, s);
    }
    cout << best << '\n';
}
