#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    long long x; scanf("%lld", &x);
    long long cur = x, best = x;                // best stretch ending here, best overall
    for (int i = 1; i < n; i++) {
        scanf("%lld", &x);
        cur = x + max(0LL, cur);                // extend only if it helps
        best = max(best, cur);
    }
    printf("%lld\n", best);
}
