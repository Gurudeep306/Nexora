#include <bits/stdc++.h>
using namespace std;

struct Iterator {                     // the inner iterator: only next and hasNext
    const vector<long long> &a; size_t i = 0;
    Iterator(const vector<long long> &v) : a(v) {}
    bool hasNext() const { return i < a.size(); }
    long long next() { return a[i++]; }
};

struct PeekingIterator {
    Iterator it; bool has; long long cached = 0;
    PeekingIterator(const vector<long long> &v) : it(v) { has = it.hasNext(); if (has) cached = it.next(); }
    bool hasNext() const { return has; }
    long long peek() const { return cached; }
    long long next() {
        long long r = cached;
        has = it.hasNext();
        if (has) cached = it.next();      // refill the cache
        return r;
    }
};

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    PeekingIterator pk(a);
    cin >> q;
    string op, out;
    while (q--) {
        cin >> op;
        if (op == "hasNext") out += pk.hasNext() ? "true\n" : "false\n";
        else if (!pk.hasNext()) out += "NONE\n";
        else out += to_string(op == "peek" ? pk.peek() : pk.next()) + "\n";
    }
    cout << out;
}
