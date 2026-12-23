#include <bits/stdc++.h>
using namespace std;

struct ChainSet {
    static const int M = 1 << 17;
    vector<vector<int>> b = vector<vector<int>>(M);
    vector<int>& chain(int x) { return b[x & (M - 1)]; }
    bool contains(int x) {
        for (int y : chain(x)) if (y == x) return true;
        return false;
    }
    void add(int x) { if (!contains(x)) chain(x).push_back(x); }
    void remove(int x) {
        auto& c = chain(x);
        for (size_t i = 0; i < c.size(); i++)
            if (c[i] == x) { c[i] = c.back(); c.pop_back(); return; }
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    ChainSet s;
    string op, out;
    int x;
    while (q--) {
        cin >> op >> x;
        if (op == "add") s.add(x);
        else if (op == "remove") s.remove(x);
        else out += s.contains(x) ? "true\n" : "false\n";
    }
    cout << out;
}
