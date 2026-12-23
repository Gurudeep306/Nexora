#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int lo = 0, hi = n - 1, swaps = 0;
    while (lo < hi) {
        while (lo < hi && a[lo] % 2 == 0) lo++;      // evens already in front
        while (lo < hi && a[hi] % 2 != 0) hi--;      // odds already at the back
        if (lo < hi) { swap(a[lo], a[hi]); swaps++; }
    }
    cout << swaps << '\n';
}
