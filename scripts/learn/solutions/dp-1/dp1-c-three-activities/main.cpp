#include <bits/stdc++.h>
using namespace std;

int main() {
    int n; scanf("%d", &n);
    long long s = 0, h = 0, r = 0;              // best ending with swim, hike, read
    for (int d = 0; d < n; d++) {
        long long a, b, c; scanf("%lld %lld %lld", &a, &b, &c);
        long long ns = a + max(h, r), nh = b + max(s, r), nr = c + max(s, h);   // never the same twice
        s = ns; h = nh; r = nr;
    }
    printf("%lld\n", max({s, h, r}));
}
