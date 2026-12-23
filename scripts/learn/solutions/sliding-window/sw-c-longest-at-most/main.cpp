#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long S;
    cin >> n >> S;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long s = 0;
    int l = 0, best = 0;
    for (int r = 0; r < n; r++) {
        s += a[r];
        while (s > S) s -= a[l++];                   // too big: shrink from the left
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
