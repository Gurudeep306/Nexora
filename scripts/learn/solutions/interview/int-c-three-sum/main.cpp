#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    sort(a.begin(), a.end());
    long long res = 0;
    for (int i = 0; i < n; i++) {
        if (i && a[i] == a[i - 1]) continue;          // same smallest value: same triples
        int lo = i + 1, hi = n - 1;
        while (lo < hi) {
            long long t = a[i] + a[lo] + a[hi];
            if (t < 0) lo++;
            else if (t > 0) hi--;
            else {
                res++;
                long long x = a[lo], y = a[hi];
                while (lo < hi && a[lo] == x) lo++;   // skip copies of this pair
                while (lo < hi && a[hi] == y) hi--;
            }
        }
    }
    cout << res << "\n";
}
