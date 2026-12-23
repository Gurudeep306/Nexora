#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long x;
        int k;
        scanf("%lld %d", &x, &k);
        printf("%lld %lld\n", x << k, x >> k);   // x * 2^k and floor(x / 2^k)
    }
}
