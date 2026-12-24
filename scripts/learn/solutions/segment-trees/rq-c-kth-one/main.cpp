#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    string s;
    cin >> n >> q >> s;
    int size = 1;
    while (size < n) size *= 2;
    vector<int> t(2 * size, 0);                   // number of switches on in each node's range
    for (int i = 0; i < n; i++) t[size + i] = s[i] - '0';
    for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
    string out;
    while (q--) {
        int k, x;
        cin >> k >> x;
        if (k == 1) {
            int v = size + x - 1;
            t[v] ^= 1;
            for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
        } else if (t[1] < x) out += "-1\n";
        else {
            int v = 1;
            while (v < size) {
                if (t[2 * v] >= x) v = 2 * v;                      // the k-th one is on the left
                else { x -= t[2 * v]; v = 2 * v + 1; }             // skip the left's ones
            }
            out += to_string(v - size + 1) + '\n';
        }
    }
    cout << out;
}
