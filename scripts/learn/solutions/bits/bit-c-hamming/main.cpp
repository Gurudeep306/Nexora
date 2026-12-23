#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        unsigned long long a, b;
        scanf("%llu %llu", &a, &b);
        printf("%d\n", __builtin_popcountll(a ^ b));   // 1 where they differ
    }
}
