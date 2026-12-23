#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* Values are compressed to small ids first; each level is a linked stack of push records. */
static long long *vals, *sorted_v;
static int *isPush;

static int cmp(const void *a, const void *b) {
    long long x = *(const long long *)a, y = *(const long long *)b;
    return x < y ? -1 : x > y;
}

int main(void) {
    int q;
    scanf("%d", &q);
    vals = malloc(sizeof(long long) * q);
    sorted_v = malloc(sizeof(long long) * q);
    isPush = malloc(sizeof(int) * q);
    char op[8];
    int m = 0;
    for (int i = 0; i < q; i++) {
        scanf("%7s", op);
        isPush[i] = op[1] == 'u';
        if (isPush[i]) { scanf("%lld", &vals[i]); sorted_v[m++] = vals[i]; }
    }
    qsort(sorted_v, m, sizeof(long long), cmp);
    int *freq = calloc(m + 1, sizeof(int));
    int *gtop = malloc(sizeof(int) * (q + 2));       /* gtop[f] = last record on level f */
    int *nxt = malloc(sizeof(int) * (q + 1));
    int *rid = malloc(sizeof(int) * (q + 1));        /* record -> value id */
    for (int f = 0; f <= q + 1; f++) gtop[f] = -1;
    int maxf = 0, recs = 0;
    for (int i = 0; i < q; i++) {
        if (isPush[i]) {
            int lo = 0, hi = m - 1;
            while (lo < hi) { int mid = (lo + hi) / 2; if (sorted_v[mid] < vals[i]) lo = mid + 1; else hi = mid; }
            int f = ++freq[lo];
            rid[recs] = lo;
            nxt[recs] = gtop[f];
            gtop[f] = recs++;
            if (f > maxf) maxf = f;
        } else if (maxf == 0) {
            puts("EMPTY");
        } else {
            int r = gtop[maxf];
            gtop[maxf] = nxt[r];
            freq[rid[r]]--;
            if (gtop[maxf] == -1) maxf--;
            printf("%lld\n", sorted_v[rid[r]]);
        }
    }
    return 0;
}
