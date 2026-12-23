#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* a chained table of names: FNV-1a hash, 2^17 buckets */
#define M (1 << 17)
#define MAXQ 100005
static int head[M], nxt[MAXQ], cnt[MAXQ], nodes;
static char name[MAXQ][21];

static unsigned h(const char *s) {
    unsigned x = 2166136261u;
    for (; *s; s++) x = (x ^ (unsigned char)*s) * 16777619u;
    return x & (M - 1);
}

int main(void) {
    int q;
    char s[32];
    if (scanf("%d", &q) != 1) return 0;
    while (q--) {
        scanf("%31s", s);
        unsigned b = h(s);
        int p = head[b];
        while (p && strcmp(name[p], s) != 0) p = nxt[p];
        if (!p) { p = ++nodes; strcpy(name[p], s); nxt[p] = head[b]; head[b] = p; }
        printf("%d\n", cnt[p]++);
    }
    return 0;
}
