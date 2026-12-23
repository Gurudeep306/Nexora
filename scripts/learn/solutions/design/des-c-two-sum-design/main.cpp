#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<long long, int> cnt;                // number -> copies
    string op, out;
    while (q--) {
        long long x; cin >> op >> x;
        if (op == "add") { cnt[x]++; continue; }
        bool ok = false;
        for (auto &[a, c] : cnt) {
            long long b = x - a;
            auto it = cnt.find(b);
            if (it != cnt.end() && (b != a || c > 1)) { ok = true; break; }
        }
        out += ok ? "true\n" : "false\n";
    }
    cout << (out.empty() ? "NONE\n" : out);
}
