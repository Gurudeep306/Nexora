#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    long long total = 0;
    for (auto& x : a) { cin >> x; total += x; }
    int w = n - k;                                   // the cards left form one middle block
    if (w == 0) { cout << total << '\n'; return 0; }
    long long s = 0;
    for (int i = 0; i < w; i++) s += a[i];
    long long low = s;
    for (int r = w; r < n; r++) {
        s += a[r] - a[r - w];
        low = min(low, s);
    }
    cout << total - low << '\n';
}
