#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> h(n), out(n, 0);
    for (auto& x : h) cin >> x;
    int i = 0, j = n - 1, lmax = 0, rmax = 0;
    while (i < j) {
        if (h[i] < h[j]) { lmax = max(lmax, h[i]); out[i] = lmax - h[i]; i++; }   // the left side limits bar i
        else { rmax = max(rmax, h[j]); out[j] = rmax - h[j]; j--; }
    }
    string s;
    for (int k = 0; k < n; k++) { s += to_string(out[k]); s += (k + 1 < n ? ' ' : '\n'); }
    cout << s;
}
