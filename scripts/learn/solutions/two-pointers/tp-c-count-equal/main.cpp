#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long T;
    cin >> n >> T;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    int lo = 0, hi = n - 1;
    long long cnt = 0;
    while (lo < hi) {
        long long s = a[lo] + a[hi];
        if (s < T) lo++;
        else if (s > T) hi--;
        else if (a[lo] == a[hi]) {                   // the whole block is one value
            long long k = hi - lo + 1;
            cnt += k * (k - 1) / 2;
            break;
        } else {
            int l2 = lo, h2 = hi;
            while (a[l2] == a[lo]) l2++;
            while (a[h2] == a[hi]) h2--;
            cnt += 1LL * (l2 - lo) * (hi - h2);      // every copy pairs with every copy
            lo = l2; hi = h2;
        }
    }
    cout << cnt << '\n';
}
