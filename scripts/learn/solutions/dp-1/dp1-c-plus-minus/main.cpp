#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n, t; scanf("%d %d", &n, &t);
    vector<int> a(n);
    int S = 0;
    for (auto& x : a) { scanf("%d", &x); S += x; }
    if (abs(t) > S || (S + t) % 2) { puts("0"); return 0; }
    int goal = (S + t) / 2;                         // the +-numbers must sum to this
    vector<long long> ways(goal + 1, 0);
    ways[0] = 1;
    for (int x : a)
        for (int s = goal; s >= x; s--) ways[s] = (ways[s] + ways[s - x]) % MOD;
    printf("%lld\n", ways[goal]);
}
