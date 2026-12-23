#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long run = 0, low = LLONG_MAX;
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        run += x;
        low = min(low, run);                       // the lowest running total
    }
    cout << max(1LL, 1 - low) << '\n';
}
