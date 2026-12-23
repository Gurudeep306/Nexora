#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<int> best(n + 1, INT_MAX);
    best[0] = 0;
    for (int i = 1; i <= n; i++)
        for (int k = 1; k * k <= i; k++)             // the last square is k*k
            best[i] = min(best[i], best[i - k * k] + 1);
    cout << best[n] << "\n";
}
