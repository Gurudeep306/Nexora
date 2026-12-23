#include <bits/stdc++.h>
using namespace std;
typedef long long ll;

ll C(ll t, int k) {                      // t choose k, for k <= 3
    if (k < 0 || k > t) return 0;
    if (k == 0) return 1;
    if (k == 1) return t;
    if (k == 2) return t * (t - 1) / 2;
    return t * (t - 1) * (t - 2) / 6;
}

int main() {
    char buf[128];
    int K;
    scanf("%127s %d", buf, &K);
    string N = buf;
    int L = N.size(), used = 0;
    const ll P9[4] = {1, 9, 81, 729};
    ll tot = 0;
    for (int i = 0; i < L; i++) {
        int dig = N[i] - '0', tail = L - 1 - i;
        for (int d = 0; d < dig; d++) {           // a smaller digit frees the tail
            int k = K - used - (d ? 1 : 0);
            if (k >= 0 && k <= tail) tot += C(tail, k) * P9[k];
        }
        if (dig) used++;
        if (used > K) break;
    }
    if (used == K) tot++;                         // N itself
    printf("%lld\n", tot);
}
