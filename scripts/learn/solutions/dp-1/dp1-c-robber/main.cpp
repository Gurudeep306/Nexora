#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    long long prev2 = 0, prev1 = 0;            // best[i - 2], best[i - 1]
    for (int i = 0; i < n; i++) {
        long long x; scanf("%lld", &x);
        long long cur = max(prev1, prev2 + x); // skip house i, or take it
        prev2 = prev1; prev1 = cur;
    }
    printf("%lld\n", prev1);
}
