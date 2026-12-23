#include <bits/stdc++.h>
using namespace std;

const int B = 100003;                                   // a prime number of buckets
vector<pair<long long, long long>> bucket[B];

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    string op, out;
    while (q--) {
        long long k; cin >> op >> k;
        auto &b = bucket[k % B];
        int at = -1;
        for (int i = 0; i < (int)b.size(); i++) if (b[i].first == k) { at = i; break; }
        if (op == "put") {
            long long v; cin >> v;
            if (at >= 0) b[at].second = v; else b.push_back({k, v});
        } else if (op == "get") {
            out += (at >= 0 ? to_string(b[at].second) : string("-1")) + "\n";
        } else if (at >= 0) {
            b[at] = b.back();                               // swap with the last, then shrink
            b.pop_back();
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
