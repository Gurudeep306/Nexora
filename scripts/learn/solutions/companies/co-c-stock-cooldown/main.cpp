#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false); cin.tie(nullptr);
    int n; cin >> n;
    long long hold = LLONG_MIN / 4, sold = 0, rest = 0;
    for (int i = 0; i < n; i++) {
        long long x; cin >> x;
        long long h2 = max(hold, rest - x);    // keep holding, or buy from rest
        long long s2 = hold + x;               // sell today
        long long r2 = max(rest, sold);        // stay out, or finish the cooldown
        hold = h2; sold = s2; rest = r2;       // all three from yesterday's values
    }
    cout << max(sold, rest) << "\n";
}
