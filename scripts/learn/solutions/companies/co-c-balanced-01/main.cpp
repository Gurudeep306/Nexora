#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<int> first(2 * n + 1, INT_MIN);           // running sum s lives at s + n
    first[n] = -1;                                   // sum 0 before the array starts
    int p = 0, best = 0;
    for (int i = 0; i < n; i++) {
        int x; cin >> x;
        p += x == 1 ? 1 : -1;
        if (first[p + n] != INT_MIN) best = max(best, i - first[p + n]);
        else first[p + n] = i;                       // keep only the earliest position
    }
    cout << best << "\n";
}
