#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    vector<long long> c(n);
    for (auto& x : c) scanf("%lld", &x);
    long long a = 0, b = 0;                     // best[i - 2], best[i - 1]
    for (int i = 2; i <= n; i++) {
        long long cur = min(b + c[i - 1], a + c[i - 2]);
        a = b; b = cur;
    }
    printf("%lld\n", b);
}
