#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<unsigned> a(n);
    for (auto& x : a) cin >> x;
    sort(a.begin(), a.end(), [](unsigned x, unsigned y) {
        int bx = __builtin_popcount(x), by = __builtin_popcount(y);
        return bx != by ? bx < by : x < y;
    });
    for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? ' ' : '\n');
}
