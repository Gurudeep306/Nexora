#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long x, cur, best;
    cin >> x;
    cur = best = x;                       // a run must be non-empty
    for (int i = 1; i < n; i++) {
        cin >> x;
        cur = max(x, cur + x);            // extend, or start again here
        best = max(best, cur);
    }
    cout << best << '\n';
}
