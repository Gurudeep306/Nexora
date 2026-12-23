#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    int B = 1;
    while (B * B < n) B++;
    vector<long long> block((n + B - 1) / B, 0);
    for (int i = 0; i < n; i++) block[i / B] += a[i];
    while (q--) {
        int t;
        scanf("%d", &t);
        if (t == 1) {
            int i; long long x;
            scanf("%d %lld", &i, &x);
            i--;
            block[i / B] += x - a[i];
            a[i] = x;
        } else {
            int l, r;
            scanf("%d %d", &l, &r);
            l--; r--;
            long long s = 0;
            while (l <= r && l % B != 0) s += a[l++];               // loose cells, left
            while (l + B - 1 <= r) { s += block[l / B]; l += B; }   // whole blocks
            while (l <= r) s += a[l++];                             // loose cells, right
            printf("%lld\n", s);
        }
    }
}
