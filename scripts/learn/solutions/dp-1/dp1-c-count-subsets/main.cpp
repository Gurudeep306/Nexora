#include <bits/stdc++.h>
using namespace std;

int main() {
    const long long MOD = 1000000007;
    int n, t; scanf("%d %d", &n, &t);
    vector<long long> ways(t + 1, 0);
    ways[0] = 1;                                    // the empty choice
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        for (int s = t; s >= x; s--)                // without x + with x
            ways[s] = (ways[s] + ways[s - x]) % MOD;
    }
    printf("%lld\n", ways[t]);
}
