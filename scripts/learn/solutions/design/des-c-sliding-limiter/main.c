#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#define SBITS 19
#define SCAP (1 << SBITS)
static char *skey[SCAP];
static int sid_[SCAP], nsids = 0;

static int sid_of(const char *s, int create) {
    unsigned h = 2166136261u;
    for (const char *p = s; *p; p++) h = (h ^ (unsigned char)*p) * 16777619u;
    int i = (int)(h & (SCAP - 1));
    while (skey[i] && strcmp(skey[i], s) != 0) i = (i + 1) & (SCAP - 1);
    if (skey[i]) return sid_[i];
    if (!create) return -1;
    skey[i] = malloc(strlen(s) + 1);
    strcpy(skey[i], s);
    sid_[i] = nsids;
    return nsids++;
}

/* per user: a growing array of allowed times and the index of its front */
typedef struct { long long *t; int head, n, cap; } Log;
static Log logs[SCAP / 2];

int main(void) {
    long long k, w; int q;
    scanf("%lld %lld %d", &k, &w, &q);
    char u[16];
    while (q--) {
        long long t; scanf("%15s %lld", u, &t);
        Log *d = &logs[sid_of(u, 1)];
        while (d->head < d->n && d->t[d->head] <= t - w) d->head++;   /* out of the window */
        if (d->n - d->head < k) {
            if (d->n == d->cap) { d->cap = d->cap ? 2 * d->cap : 4; d->t = realloc(d->t, sizeof(long long) * d->cap); }
            d->t[d->n++] = t;
            puts("true");
        } else puts("false");
    }
    return 0;
}
