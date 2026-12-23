#include <stdio.h>
#include <string.h>

char a[20005], b[20005];
int prv[20005], cur[20005];

int main(void) {
    int k;
    scanf("%d %20004s %20004s", &k, a, b);
    int n = strlen(a), m = strlen(b);
    if (n - m > k || m - n > k) { puts("-1"); return 0; }
    const int BIG = k + 1;
    for (int j = 0; j <= m; j++) prv[j] = j <= k ? j : BIG;
    for (int i = 1; i <= n; i++) {
        int lo = i - k > 0 ? i - k : 0, hi = i + k < m ? i + k : m;
        for (int j = lo; j <= hi; j++) {
            if (j == 0) { cur[0] = i < BIG ? i : BIG; continue; }
            int v;
            if (a[i - 1] == b[j - 1]) v = prv[j - 1];
            else {
                v = prv[j - 1];
                if (j <= i - 1 + k && prv[j] < v) v = prv[j];          /* inside the previous band? */
                if (j - 1 >= lo && cur[j - 1] < v) v = cur[j - 1];     /* inside this band? */
                v++;
            }
            cur[j] = v < BIG ? v : BIG;
        }
        for (int j = lo; j <= hi; j++) prv[j] = cur[j];
        if (lo > 0) prv[lo - 1] = BIG;                                  /* left of the band */
    }
    printf("%d\n", prv[m] <= k ? prv[m] : -1);
    return 0;
}
