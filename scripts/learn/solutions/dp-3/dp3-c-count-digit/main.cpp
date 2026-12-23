#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

ll countDigit(ll N, int d) {              // times digit d is written in 1..N
    ll tot = 0;
    for (ll p = 1; p <= N; ) {
        ll high = N / p / 10, cur = N / p % 10, low = N % p;
        if (d == 0) {
            if (high == 0) break;
            high--;                       // a 0 here needs a non-zero digit above
            tot += high * p + (cur > 0 ? p : low + 1);
        } else {
            tot += high * p + (cur > d ? p : cur == d ? low + 1 : 0);
        }
        if (p > N / 10) break;            // the next place would pass N (and overflow)
        p *= 10;
    }
    return tot;
}

int main() {
    int q;
    scanf("%d", &q);
    while (q--) {
        ll N;
        int d;
        scanf("%lld %d", &N, &d);
        printf("%lld\n", countDigit(N, d));
    }
}
