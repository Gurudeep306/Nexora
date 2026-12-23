#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    vector<int> a(n);
    int m = 0;
    for (auto& x : a) { cin >> x; m += x; }
    if (m == 0) { cout << 0 << '\n'; return 0; }
    int z = 0;
    for (int i = 0; i < m; i++) z += a[i] == 0;
    int best = z;
    for (int s = 1; s < n; s++) {                    // block of m seats starting at s, mod n
        z += (a[(s + m - 1) % n] == 0) - (a[s - 1] == 0);
        best = min(best, z);
    }
    cout << best << '\n';
}
