#include <bits/stdc++.h>
using namespace std;

int main() {
    long long B;
    string x, y;
    cin >> B >> x >> y;
    int n = x.size(), l = 0, best = 0;
    long long cost = 0;
    for (int r = 0; r < n; r++) {
        cost += abs(x[r] - y[r]);
        while (cost > B) { cost -= abs(x[l] - y[l]); l++; }
        best = max(best, r - l + 1);
    }
    cout << best << '\n';
}
