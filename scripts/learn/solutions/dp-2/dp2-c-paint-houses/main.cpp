#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    long long R, G, B;
    scanf("%lld %lld %lld", &R, &G, &B);
    for (int i = 1; i < n; i++) {
        long long r, g, b;
        scanf("%lld %lld %lld", &r, &g, &b);
        long long nr = r + min(G, B), ng = g + min(R, B), nb = b + min(R, G);   // a different colour before
        R = nr; G = ng; B = nb;
    }
    printf("%lld\n", min({R, G, B}));
}
