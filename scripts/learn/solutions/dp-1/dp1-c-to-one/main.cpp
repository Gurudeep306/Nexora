#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> best(n + 1, 0);
    for (int i = 2; i <= n; i++) {
        int b = best[i - 1];
        if (i % 2 == 0) b = min(b, best[i / 2]);
        if (i % 3 == 0) b = min(b, best[i / 3]);
        best[i] = b + 1;                         // one move, then the best from there
    }
    cout << best[n] << "\n";
}
