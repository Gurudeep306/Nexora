#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long reach = 0;
    bool ok = true;
    for (int i = 0; i < n; i++) {
        long long a; cin >> a;
        if (i > reach) { ok = false; break; }       // square i is cut off
        reach = max(reach, i + a);
    }
    cout << (ok ? "YES" : "NO") << "\n";
}
