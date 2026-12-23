#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int r, c;
    cin >> r >> c;
    int N = r * c;
    vector<int> a(N);
    for (auto &x : a) cin >> x;
    vector<int> idx(N);
    iota(idx.begin(), idx.end(), 0);
    sort(idx.begin(), idx.end(), [&](int p, int q) { return a[p] > a[q]; }); // larger cells first
    vector<int> best(N, 1); // most cells on a climb that starts here
    int ans = 1;
    for (int i : idx) {
        int y = i / c, x = i % c, b = 1;
        if (y > 0 && a[i - c] > a[i]) b = max(b, best[i - c] + 1);
        if (y < r - 1 && a[i + c] > a[i]) b = max(b, best[i + c] + 1);
        if (x > 0 && a[i - 1] > a[i]) b = max(b, best[i - 1] + 1);
        if (x < c - 1 && a[i + 1] > a[i]) b = max(b, best[i + 1] + 1);
        best[i] = b;
        ans = max(ans, b);
    }
    cout << ans << '\n';
}
