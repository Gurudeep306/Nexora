#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, m;
    cin >> n >> m;
    int size = 1;
    while (size < n) size *= 2;
    vector<int> t(2 * size, 0);                   // maximum free rooms in each node's range
    for (int i = 0; i < n; i++) cin >> t[size + i];
    for (int v = size - 1; v > 0; v--) t[v] = max(t[2 * v], t[2 * v + 1]);
    string out;
    for (int j = 0; j < m; j++) {
        int r;
        cin >> r;
        int got = 0;
        if (t[1] >= r) {
            int v = 1;
            while (v < size) v = t[2 * v] >= r ? 2 * v : 2 * v + 1;   // leftmost child that fits
            got = v - size + 1;
            t[v] -= r;
            for (v /= 2; v > 0; v /= 2) t[v] = max(t[2 * v], t[2 * v + 1]);
        }
        out += to_string(got) + (j + 1 < m ? ' ' : '\n');
    }
    cout << out;
}
