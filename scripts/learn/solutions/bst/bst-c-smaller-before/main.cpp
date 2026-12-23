#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    vector<long long> vals(a);
    sort(vals.begin(), vals.end());
    vals.erase(unique(vals.begin(), vals.end()), vals.end());
    int m = vals.size();
    vector<int> fen(m + 1, 0);  // Fenwick tree over ranks 1..m
    string out;
    for (int i = 0; i < n; i++) {
        int r = lower_bound(vals.begin(), vals.end(), a[i]) - vals.begin() + 1;
        int c = 0;
        for (int j = r - 1; j > 0; j -= j & -j) c += fen[j];  // marks strictly below rank r
        for (int j = r; j <= m; j += j & -j) fen[j]++;
        if (i) out += ' ';
        out += to_string(c);
    }
    cout << out << '\n';
    return 0;
}
