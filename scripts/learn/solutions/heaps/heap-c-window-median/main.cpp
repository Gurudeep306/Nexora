#include <bits/stdc++.h>
using namespace std;

priority_queue<long long> lo;                                        // the smaller half
priority_queue<long long, vector<long long>, greater<long long>> hi; // the larger half
unordered_map<long long, int> dead;                                  // deletions not yet carried out
int nlo = 0, nhi = 0;                                                // live sizes

template <class H> void prune(H& h) {
    while (!h.empty()) {
        auto it = dead.find(h.top());
        if (it == dead.end() || it->second == 0) break;
        it->second--;
        h.pop();
    }
}

void add(long long x) {
    if (lo.empty() || x <= lo.top()) { lo.push(x); nlo++; } else { hi.push(x); nhi++; }
}

void removeVal(long long x) {
    dead[x]++;
    if (!lo.empty() && x <= lo.top()) { nlo--; if (x == lo.top()) prune(lo); }
    else { nhi--; if (!hi.empty() && x == hi.top()) prune(hi); }
}

void balance() {
    while (nlo > nhi + 1) { hi.push(lo.top()); lo.pop(); nlo--; nhi++; prune(lo); }
    while (nlo < nhi) { lo.push(hi.top()); hi.pop(); nhi--; nlo++; prune(hi); }
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    for (int i = 0; i < k; i++) { add(a[i]); balance(); }
    string out = to_string(lo.top());
    for (int i = k; i < n; i++) {
        add(a[i]);
        removeVal(a[i - k]);
        balance();
        out += " " + to_string(lo.top());
    }
    cout << out << "\n";
}
