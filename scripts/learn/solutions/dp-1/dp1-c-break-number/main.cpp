#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; cin >> n;
    vector<long long> best(n + 1, 0);
    best[1] = 1;
    for (int i = 2; i <= n; i++)
        for (int j = 1; j < i; j++)          // first part j; the rest whole or split
            best[i] = max(best[i], (long long)j * max((long long)(i - j), best[i - j]));
    cout << best[n] << "\n";
}
