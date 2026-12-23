#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto &x : a) cin >> x;
    if (n == 1) { cout << 0 << "\n"; return 0; }
    long long jumps = 0, end = 0, far = 0;            // [.., end] is reachable in `jumps` jumps
    for (int i = 0; i < n - 1; i++) {
        far = max(far, i + a[i]);                     // reachable with one more jump
        if (i == end) {                               // this level is used up
            if (far <= i) { cout << -1 << "\n"; return 0; }
            jumps++; end = far;
            if (end >= n - 1) break;
        }
    }
    cout << jumps << "\n";
}
