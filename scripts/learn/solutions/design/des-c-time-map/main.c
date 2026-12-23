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

typedef struct { long long *t; char **v; int n, cap; } Entries;
static Entries store[SCAP / 2];

int main(void) {
    int q, printed = 0;
    scanf("%d", &q);
    char op[8], key[16], val[16];
    while (q--) {
        scanf("%7s %15s", op, key);
        if (op[0] == 's') {
            long long t; scanf("%15s %lld", val, &t);
            Entries *e = &store[sid_of(key, 1)];
            if (e->n == e->cap) {
                e->cap = e->cap ? 2 * e->cap : 4;
                e->t = realloc(e->t, sizeof(long long) * e->cap);
                e->v = realloc(e->v, sizeof(char *) * e->cap);
            }
            e->t[e->n] = t;                                     /* stays sorted */
            e->v[e->n] = malloc(strlen(val) + 1);
            strcpy(e->v[e->n++], val);
        } else {
            long long t; scanf("%lld", &t);
            printed = 1;
            int id = sid_of(key, 0);
            Entries *e = id >= 0 ? &store[id] : NULL;
            int lo = 0, hi = e ? e->n : 0;                      /* first index with time > t */
            while (lo < hi) { int mid = (lo + hi) / 2; if (e->t[mid] <= t) lo = mid + 1; else hi = mid; }
            puts(lo > 0 ? e->v[lo - 1] : "-");
        }
    }
    if (!printed) puts("NONE");
    return 0;
}
