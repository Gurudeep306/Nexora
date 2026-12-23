#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    long long n;
    int q;
    cin >> n >> q;
    string out;
    while (q--) {
        long long k;
        cin >> k;
        long long p = k > 0 ? (k - 1) / 2 : -1;
        long long l = 2 * k + 1 < n ? 2 * k + 1 : -1;
        long long r = 2 * k + 2 < n ? 2 * k + 2 : -1;
        int level = 64 - __builtin_clzll((unsigned long long)(k + 1));   // bit length of k + 1
        out += to_string(p) + ' ' + to_string(l) + ' ' + to_string(r) + ' ' + to_string(level) + '\n';
    }
    cout << out;
}
