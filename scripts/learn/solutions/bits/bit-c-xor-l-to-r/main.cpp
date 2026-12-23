#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long ull;

ull f(ull n) {                       // 0 ^ 1 ^ ... ^ n, period 4
    switch (n % 4) {
        case 0: return n;
        case 1: return 1;
        case 2: return n + 1;
        default: return 0;
    }
}

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        ull l, r;
        scanf("%llu %llu", &l, &r);
        printf("%llu\n", f(r) ^ f(l - 1));   // the part below l cancels
    }
}
