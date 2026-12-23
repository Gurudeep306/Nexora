#include <stdio.h>
#include <stdlib.h>
#include <string.h>

long long starts[20005], ends[20005];

int main(void) {
    int q, cnt = 0; /* accepted bookings, sorted by start */
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        long long s, e;
        scanf("%lld %lld", &s, &e);
        int lo = 0, hi = cnt; /* first booking starting at or after s */
        while (lo < hi) {
            int m = (lo + hi) / 2;
            if (starts[m] < s) lo = m + 1; else hi = m;
        }
        int ok = (lo == cnt || starts[lo] >= e) && (lo == 0 || ends[lo - 1] <= s);
        if (ok) {
            memmove(starts + lo + 1, starts + lo, sizeof(long long) * (cnt - lo));
            memmove(ends + lo + 1, ends + lo, sizeof(long long) * (cnt - lo));
            starts[lo] = s;
            ends[lo] = e;
            cnt++;
        }
        printf(ok ? "YES\n" : "NO\n");
    }
    return 0;
}
