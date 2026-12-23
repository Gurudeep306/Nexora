#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, v;
    cin >> n >> v;
    vector<int> a(n);
    for (auto& x : a) cin >> x;
    int w = 0;
    for (int r = 0; r < n; r++)
        if (a[r] != v) a[w++] = a[r];               // keep it at the writer
    cout << w << '\n';
    if (w) {
        string out;
        for (int i = 0; i < w; i++) { out += to_string(a[i]); out += (i + 1 < w ? ' ' : '\n'); }
        cout << out;
    }
}
