#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int q; cin >> q;
    string out;
    while (q--) {
        long long x, y; cin >> x >> y;
        long long ops = 0;
        while (y > x) { y = (y % 2 == 0) ? y / 2 : y + 1; ops++; }   // walk back from Y
        out += to_string(ops + x - y) + "\n";
    }
    cout << out;
}
