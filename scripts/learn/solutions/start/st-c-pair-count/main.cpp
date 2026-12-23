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
    // Sort, then two pointers: no hash map, so no worry about anti-hash tests.
    sort(a.begin(), a.end());
    long long count = 0;
    int l = 0, r = n - 1;
    while (l < r) {
        long long s = a[l] + a[r];
        if (s < k) l++;
        else if (s > k) r--;
        else if (a[l] == a[r]) {                 // every value in [l, r] is equal
            long long m = r - l + 1;
            count += m * (m - 1) / 2;
            break;
        } else {
            long long cl = 1, cr = 1;
            while (l + 1 < r && a[l + 1] == a[l]) { l++; cl++; }
            while (r - 1 > l && a[r - 1] == a[r]) { r--; cr++; }
            count += cl * cr;
            l++;
            r--;
        }
    }
    cout << count << "\n";
    return 0;
}
