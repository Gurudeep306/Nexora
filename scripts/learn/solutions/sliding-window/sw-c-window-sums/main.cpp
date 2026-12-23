#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n, k;
    cin >> n >> k;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long s = 0;
    for (int i = 0; i < k; i++) s += a[i];
    string out = to_string(s);
    for (int r = k; r < n; r++) {
        s += a[r] - a[r - k];                        // one value in, one value out
        out += ' ';
        out += to_string(s);
    }
    cout << out << '\n';
}
