#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> x(n), y(n);
    for (int i = 0; i < n; i++) cin >> x[i] >> y[i];
    if (n <= 2) { cout << n << '\n'; return 0; }
    int best = 0;
    map<pair<int, int>, int> c;
    for (int i = 0; i < n; i++) {
        c.clear();
        int top = 0;
        for (int j = 0; j < n; j++) {
            if (j == i) continue;
            int dx = x[j] - x[i], dy = y[j] - y[i];
            int g = gcd(abs(dx), abs(dy));
            dx /= g; dy /= g;
            if (dx < 0 || (dx == 0 && dy < 0)) { dx = -dx; dy = -dy; }
            top = max(top, ++c[{dx, dy}]);
        }
        best = max(best, top + 1);
    }
    cout << best << '\n';
}
