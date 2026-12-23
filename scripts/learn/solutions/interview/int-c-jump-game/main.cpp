#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long reach = 0;                      // farthest stone reachable so far
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        if (i > reach) { cout << "NO\n"; return 0; }   // nothing earlier gets here
        reach = max(reach, i + x);
    }
    cout << "YES\n";
}
