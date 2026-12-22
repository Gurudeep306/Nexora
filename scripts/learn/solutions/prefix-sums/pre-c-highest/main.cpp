#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    cin >> n;
    long long alt = 0, best = 0;                    // best starts at the starting altitude 0
    for (int i = 0; i < n; i++) {
        long long x;
        cin >> x;
        alt += x;
        best = max(best, alt);
    }
    cout << best << '\n';
}
