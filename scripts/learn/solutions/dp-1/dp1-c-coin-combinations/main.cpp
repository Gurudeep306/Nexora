#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int k, x; scanf("%d %d", &k, &x);
    vector<long long> ways(x + 1, 0);
    ways[0] = 1;
    for (int i = 0; i < k; i++) {                   // coins outside: each combination once
        int c; scanf("%d", &c);
        for (int a = c; a <= x; a++) ways[a] = (ways[a] + ways[a - c]) % MOD;
    }
    printf("%lld\n", ways[x]);
}
