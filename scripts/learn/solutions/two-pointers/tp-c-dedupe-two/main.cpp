#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    int w = 0;
    for (int r = 0; r < n; r++)
        if (w < 2 || a[r] != a[w - 2]) a[w++] = a[r];   // the kept part has fewer than two copies
    string out = to_string(w) + "\n";
    for (int i = 0; i < w; i++) { out += to_string(a[i]); out += (i + 1 < w ? ' ' : '\n'); }
    cout << out;
}
