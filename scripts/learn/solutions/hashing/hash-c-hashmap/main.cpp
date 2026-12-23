#include <bits/stdc++.h>
using namespace std;

struct ChainMap {
    static const int M = 1 << 17;
    vector<vector<pair<int, int>>> b = vector<vector<pair<int, int>>>(M);
    vector<pair<int, int>>& chain(int k) { return b[k & (M - 1)]; }
    void put(int k, int v) {
        auto& c = chain(k);
        for (auto& e : c) if (e.first == k) { e.second = v; return; }
        c.push_back({k, v});
    }
    int get(int k) {
        for (auto& e : chain(k)) if (e.first == k) return e.second;
        return -1;
    }
    void remove(int k) {
        auto& c = chain(k);
        for (size_t i = 0; i < c.size(); i++)
            if (c[i].first == k) { c[i] = c.back(); c.pop_back(); return; }
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    ChainMap mp;
    string op, out;
    while (q--) {
        int k, v;
        cin >> op >> k;
        if (op == "put") { cin >> v; mp.put(k, v); }
        else if (op == "get") { out += to_string(mp.get(k)); out += '\n'; }
        else mp.remove(k);
    }
    cout << out;
}
