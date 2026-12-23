#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> best(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int b = INT_MAX;
        for (int x = i; x > 0; x /= 10) {
            int d = x % 10;
            if (d) b = min(b, best[i - d]);      // first move: subtract digit d
        }
        best[i] = b + 1;
    }
    cout << best[n] << "\n";
}
