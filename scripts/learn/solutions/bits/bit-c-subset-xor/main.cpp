#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &v : a) cin >> v;
    vector<int> x(1 << n, 0);
    int best = 0;
    for (int mask = 1; mask < (1 << n); mask++) {
        x[mask] = x[mask & (mask - 1)] ^ a[__builtin_ctz(mask)];   // a smaller subset, one more item
        best = max(best, x[mask]);
    }
    cout << best << "\n";
}
