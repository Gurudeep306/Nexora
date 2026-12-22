#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    vector<long long> a(n);
    for (auto& x : a) cin >> x;
    long long jumps = 0, end = 0, far = 0;
    for (int i = 0; i + 1 < n; i++) {
        far = max(far, i + a[i]);
        if (i == end) {                         // this window is used up
            if (far <= i) { cout << -1 << "\n"; return 0; }
            jumps++; end = far;
        }
    }
    cout << jumps << "\n";
}
