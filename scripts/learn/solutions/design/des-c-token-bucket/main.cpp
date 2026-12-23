#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long C, r; int q;
    cin >> C >> r >> q;
    long long tokens = C, last = 0;
    string out;
    while (q--) {
        long long t, c; cin >> t >> c;
        tokens = min(C, tokens + (t - last) * r);     // refill lazily, capped at C
        last = t;
        if (tokens >= c) { tokens -= c; out += "true\n"; }
        else out += "false\n";
    }
    cout << out;
}
