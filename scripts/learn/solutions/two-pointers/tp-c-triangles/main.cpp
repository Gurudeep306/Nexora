#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end());
    long long cnt = 0;
    for (int k = n - 1; k >= 2; k--) {               // a[k] is the longest side
        int lo = 0, hi = k - 1;
        while (lo < hi) {
            if (a[lo] + a[hi] > a[k]) { cnt += hi - lo; hi--; }
            else lo++;
        }
    }
    cout << cnt << '\n';
}
