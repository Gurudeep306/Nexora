#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        ll n;
        scanf("%lld", &n);
        ll m = n + 1, total = 0;                 // the numbers 0..n
        for (int b = 0; (1LL << b) <= n; b++) {
            ll half = 1LL << b, cycle = half << 1;
            total += (m / cycle) * half;         // full blocks: half ones each
            total += max(0LL, m % cycle - half); // the partial block
        }
        printf("%lld\n", total);
    }
}
