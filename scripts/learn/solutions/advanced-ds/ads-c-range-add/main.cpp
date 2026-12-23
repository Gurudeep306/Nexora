#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    int B = 1;
    while (B * B < n) B++;
    int nb = (n + B - 1) / B;
    vector<long long> bsum(nb, 0), lazy(nb, 0);    // lazy[b]: added to every cell of block b
    for (int i = 0; i < n; i++) bsum[i / B] += a[i];
    while (q--) {
        int t, l, r;
        scanf("%d %d %d", &t, &l, &r);
        l--; r--;
        if (t == 1) {
            long long x;
            scanf("%lld", &x);
            while (l <= r && l % B != 0) { a[l] += x; bsum[l / B] += x; l++; }
            while (l + B - 1 <= r) { lazy[l / B] += x; l += B; }
            while (l <= r) { a[l] += x; bsum[l / B] += x; l++; }
        } else {
            long long s = 0;
            while (l <= r && l % B != 0) { s += a[l] + lazy[l / B]; l++; }
            while (l + B - 1 <= r) { s += bsum[l / B] + lazy[l / B] * B; l += B; }
            while (l <= r) { s += a[l] + lazy[l / B]; l++; }
            printf("%lld\n", s);
        }
    }
}
