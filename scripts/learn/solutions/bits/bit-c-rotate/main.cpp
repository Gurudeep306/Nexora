#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        uint32_t x;
        long long k;
        scanf("%u %lld", &x, &k);
        k %= 32;
        uint32_t ans = k ? (x << k) | (x >> (32 - k)) : x;   // top k bits wrap to the bottom
        printf("%u\n", ans);
    }
}
