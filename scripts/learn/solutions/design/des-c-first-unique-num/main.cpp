#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    unordered_map<long long, int> cnt;
    list<long long> uniq;                                    // numbers seen once, in order
    unordered_map<long long, list<long long>::iterator> where;
    auto add = [&](long long x) {
        int c = ++cnt[x];
        if (c == 1) { uniq.push_back(x); where[x] = prev(uniq.end()); }
        else if (c == 2) { uniq.erase(where[x]); where.erase(x); }
    };
    int n, q;
    cin >> n;
    for (int i = 0; i < n; i++) { long long x; cin >> x; add(x); }
    cin >> q;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "add") { long long x; cin >> x; add(x); }
        else out += (uniq.empty() ? string("-1") : to_string(uniq.front())) + "\n";
    }
    cout << (out.empty() ? "NONE\n" : out);
}
