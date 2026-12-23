#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n;
    vector<long long> bal(n + 2, 0);
    for (int i = 1; i <= n; i++) cin >> bal[i];
    cin >> q;
    auto ok = [&](long long a) { return 1 <= a && a <= n; };
    string op, out;
    while (q--) {
        cin >> op;
        bool r;
        if (op == "deposit") {
            long long a, x; cin >> a >> x;
            r = ok(a);
            if (r) bal[a] += x;
        } else if (op == "withdraw") {
            long long a, x; cin >> a >> x;
            r = ok(a) && bal[a] >= x;
            if (r) bal[a] -= x;
        } else {
            long long a, b, x; cin >> a >> b >> x;
            r = ok(a) && ok(b) && bal[a] >= x;   // check everything first
            if (r) { bal[a] -= x; bal[b] += x; }
        }
        out += r ? "true\n" : "false\n";
    }
    cout << out;
}
