#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int q;
    cin >> q;
    while (q--) {
        long long n;
        cin >> n;
        cout << n * (n + 1) / 2 << "\n";   // n(n+1) <= 1e18 + 1e9 fits in 64 bits
    }
    return 0;
}
