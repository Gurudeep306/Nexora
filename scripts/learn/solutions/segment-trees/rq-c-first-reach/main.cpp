#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, q;
    cin >> n >> q;
    int size = 1;
    while (size < n) size *= 2;
    vector<long long> t(2 * size, 0);             // leaves at size .. size + n - 1
    for (int i = 0; i < n; i++) cin >> t[size + i];
    for (int v = size - 1; v > 0; v--) t[v] = t[2 * v] + t[2 * v + 1];
    string out;
    while (q--) {
        int k;
        cin >> k;
        if (k == 1) {
            int i;
            long long x;
            cin >> i >> x;
            int v = size + i - 1;
            t[v] = x;
            for (v /= 2; v > 0; v /= 2) t[v] = t[2 * v] + t[2 * v + 1];
        } else {
            long long need;
            cin >> need;
            if (t[1] < need) { out += "-1\n"; continue; }
            int v = 1;
            while (v < size) {
                if (t[2 * v] >= need) v = 2 * v;                   // the answer is on the left
                else { need -= t[2 * v]; v = 2 * v + 1; }          // take the left half, go right
            }
            out += to_string(v - size + 1) + '\n';
        }
    }
    cout << out;
}
