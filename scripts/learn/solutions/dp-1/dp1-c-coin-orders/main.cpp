#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int k, x; scanf("%d %d", &k, &x);
    vector<int> coins(k);
    for (auto& c : coins) scanf("%d", &c);
    vector<long long> ways(x + 1, 0);
    ways[0] = 1;
    for (int a = 1; a <= x; a++)                    // amounts outside: any coin can be last
        for (int c : coins)
            if (c <= a) ways[a] = (ways[a] + ways[a - c]) % MOD;
    printf("%lld\n", ways[x]);
}
