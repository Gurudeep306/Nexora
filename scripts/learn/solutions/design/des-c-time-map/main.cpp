#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q; cin >> q;
    unordered_map<string, pair<vector<long long>, vector<string>>> store;   // key -> times, values
    string op, key, out;
    while (q--) {
        cin >> op >> key;
        if (op == "set") {
            string v; long long t; cin >> v >> t;
            auto &e = store[key];
            e.first.push_back(t); e.second.push_back(v);                     // stays sorted
        } else {
            long long t; cin >> t;
            auto it = store.find(key);
            if (it == store.end()) { out += "-\n"; continue; }
            auto &ts = it->second.first;
            int i = upper_bound(ts.begin(), ts.end(), t) - ts.begin() - 1;   // last time <= t
            out += (i >= 0 ? it->second.second[i] : string("-")) + "\n";
        }
    }
    cout << (out.empty() ? "NONE\n" : out);
}
