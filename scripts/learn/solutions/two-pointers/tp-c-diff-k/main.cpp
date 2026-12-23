#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int i = 0, j = 1;
    bool found = false;
    while (j < n) {
        if (i == j) { j++; continue; }               // two different positions
        long long d = a[j] - a[i];
        if (d == k) { found = true; break; }
        if (d < k) j++;                              // too small: grow it
        else i++;                                    // too big: shrink it
    }
    cout << (found ? "YES" : "NO") << '\n';
}
