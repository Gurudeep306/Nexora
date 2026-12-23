#include <bits/stdc++.h>
using namespace std;

const long long EMPTY = -1, TOMB = -2;
int m;
vector<long long> t;

// Walk k's probe path. Returns the slot of k (or -1); sets the first tombstone,
// the slot where the walk stopped (if empty) and the number of slots visited.
int search(long long k, int& tomb, int& stop, int& probes) {
    tomb = stop = -1;
    int p = k % m;
    for (probes = 1; probes <= m; probes++, p = (p + 1) % m) {
        if (t[p] == EMPTY) { stop = p; return -1; }
        if (t[p] == k) return p;
        if (t[p] == TOMB && tomb < 0) tomb = p;
    }
    probes = m;
    return -1;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> m >> q;
    t.assign(m, EMPTY);
    string out;
    while (q--) {
        char op;
        long long k;
        cin >> op >> k;
        int tomb, stop, probes;
        int at = search(k, tomb, stop, probes);
        if (op == 'I') { if (at < 0) t[tomb >= 0 ? tomb : stop] = k; }
        else if (op == 'D') { if (at >= 0) t[at] = TOMB; }
        else out += (at >= 0 ? "FOUND " : "ABSENT ") + to_string(probes) + "\n";
    }
    cout << out;
}
