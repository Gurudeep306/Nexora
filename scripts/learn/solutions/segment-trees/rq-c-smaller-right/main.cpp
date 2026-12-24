#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    vector<int> vals(a);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = vals.size();
    vector<int> fw(m + 1, 0), ans(n);
    for (int i = n - 1; i >= 0; i--) {
        int r = lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin() + 1;
        int s = 0;
        for (int k = r - 1; k > 0; k -= k & -k) s += fw[k];   // values to the right, strictly smaller
        ans[i] = s;
        for (int k = r; k <= m; k += k & -k) fw[k]++;
    }
    string out;
    for (int i = 0; i < n; i++) out += to_string(ans[i]) + (i + 1 < n ? ' ' : '\n');
    cout << out;
}
