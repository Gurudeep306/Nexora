#include <bits/stdc++.h>
using namespace std;

int main() {
    int k; cin >> k;
    vector<int> c(k);
    for (auto& x : c) cin >> x;
    if (k < 2) { cout << -1 << "\n"; return 0; }
    int B = c[k - 1] + c[k - 2];                        // a failure, if any, is below this
    vector<int> best(B + 1, INT_MAX);
    best[0] = 0;
    for (int a = 1; a <= B; a++)
        for (int x : c)
            if (x <= a && best[a - x] + 1 < best[a]) best[a] = best[a - x] + 1;
    for (int x = 1; x <= B; x++) {
        int a = x, g = 0;
        for (int i = k - 1; i >= 0; i--) { g += a / c[i]; a %= c[i]; }   // greedy's count
        if (g > best[x]) { cout << x << "\n"; return 0; }
    }
    cout << -1 << "\n";
}
