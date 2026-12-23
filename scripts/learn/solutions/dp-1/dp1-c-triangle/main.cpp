#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<vector<long long>> t(n);
    for (int i = 0; i < n; i++) { t[i].resize(i + 1); for (auto& x : t[i]) scanf("%lld", &x); }
    vector<long long> best = t[n - 1];              // from the bottom row: the numbers
    for (int i = n - 2; i >= 0; i--)
        for (int j = 0; j <= i; j++)
            best[j] = t[i][j] + min(best[j], best[j + 1]);   // the better child below
    printf("%lld\n", best[0]);
}
