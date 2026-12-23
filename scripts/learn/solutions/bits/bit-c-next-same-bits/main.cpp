#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long ull;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        ull x;
        scanf("%llu", &x);
        ull c = x & (~x + 1);          // lowest 1 bit
        ull r = x + c;                 // carry through the lowest block of ones
        printf("%llu\n", (((r ^ x) >> 2) / c) | r);   // leftover ones to the bottom
    }
}
