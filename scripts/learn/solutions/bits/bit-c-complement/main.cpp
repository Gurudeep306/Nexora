#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long ull;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        ull n;
        scanf("%llu", &n);
        if (n == 0) { puts("1"); continue; }
        int k = 64 - __builtin_clzll(n);     // bit length
        ull mask = (1ULL << k) - 1;           // k ones
        printf("%llu\n", n ^ mask);
    }
}
