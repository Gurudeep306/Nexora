#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    deque<long long> hits;
    string op, out;
    while (q--) {
        long long t; cin >> op >> t;
        if (op == "hit") { hits.push_back(t); continue; }
        while (!hits.empty() && hits.front() <= t - 300) hits.pop_front();   // too old, forever
        out += to_string(hits.size()) + "\n";
    }
    cout << (out.empty() ? "NONE\n" : out);
}
