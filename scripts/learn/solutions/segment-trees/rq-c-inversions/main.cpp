#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> vals(a);                          // coordinate compression
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = vals.size();
    vector<int> fw(m + 1, 0);
    long long inv = 0;
    for (int j = 0; j < n; j++) {
        int r = lower_bound(vals.begin(), vals.end(), a[j]) - vals.begin() + 1;
        int le = 0;                               // earlier values <= a[j]
        for (int i = r; i > 0; i -= i & -i) le += fw[i];
        inv += j - le;                            // earlier values > a[j]
        for (int i = r; i <= m; i += i & -i) fw[i]++;
    }
    cout << inv << '\n';
}
