#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    const long long MOD = 1000000007LL;
    int q;
    cin >> q;
    string w, out;
    while (q--) {
        cin >> w;
        long long h = 0;
        for (char c : w) h = (h * 31 + (c - 'a' + 1)) % MOD;   // Horner's rule
        out += to_string(h);
        out += '\n';
    }
    cout << out;
}
