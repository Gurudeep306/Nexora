#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        long long n, m;
        int i, j;
        scanf("%lld %lld %d %d", &n, &m, &i, &j);
        long long mask = ((1LL << (j - i + 1)) - 1) << i;   // ones on bits i..j
        printf("%lld\n", (n & ~mask) | (m << i));           // clear the block, then fill it
    }
}
