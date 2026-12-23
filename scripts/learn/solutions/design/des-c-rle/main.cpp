#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int len; cin >> len;
    int m = len / 2;
    vector<long long> left(m), val(m);
    for (int i = 0; i < m; i++) cin >> left[i] >> val[i];
    int q; cin >> q;
    int i = 0;
    string op, out;
    while (q--) {
        long long n; cin >> op >> n;
        long long last = -1;
        while (i < m && n > 0) {
            if (left[i] >= n) {                     // this run covers the rest
                left[i] -= n; last = val[i]; n = 0;
                if (left[i] == 0) i++;
            } else {                                // eat the whole run
                n -= left[i]; i++;
            }
        }
        out += to_string(n == 0 ? last : -1) + "\n";
    }
    cout << out;
}
