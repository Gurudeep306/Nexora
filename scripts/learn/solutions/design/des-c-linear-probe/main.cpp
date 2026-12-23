#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int m, q; cin >> m >> q;
    vector<long long> table(m, -1);                  // -1 = empty
    string op, out;
    while (q--) {
        long long x; cin >> op >> x;
        int i = x % m, probes = 1;
        while (table[i] != -1 && table[i] != x) { i = (i + 1) % m; probes++; }   // walk to x or a gap
        if (op == "insert") {
            if (table[i] == -1) table[i] = x;
            out += to_string(probes) + "\n";
        } else {
            out += string(table[i] == x ? "found " : "missing ") + to_string(probes) + "\n";
        }
    }
    cout << out;
}
