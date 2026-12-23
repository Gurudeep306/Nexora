#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { char w[12]; int c; } E;
static int byWord(const void *x, const void *y) { return strcmp((const char *)x, (const char *)y); }
static int byRank(const void *x, const void *y) {
    const E *a = x, *b = y;
    if (a->c != b->c) return b->c - a->c;                /* count down */
    return strcmp(a->w, b->w);                           /* then word up */
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    char (*w)[12] = malloc(sizeof(*w) * n);
    for (int i = 0; i < n; i++) scanf("%11s", w[i]);
    qsort(w, n, sizeof(*w), byWord);                     /* equal words sit together */
    E *e = malloc(sizeof(E) * n);
    int d = 0;
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && strcmp(w[j], w[i]) == 0) j++;
        strcpy(e[d].w, w[i]); e[d].c = j - i; d++;
        i = j;
    }
    qsort(e, d, sizeof(E), byRank);
    for (int i = 0; i < k; i++) printf("%s %d\n", e[i].w, e[i].c);
    free(w); free(e);
    return 0;
}
