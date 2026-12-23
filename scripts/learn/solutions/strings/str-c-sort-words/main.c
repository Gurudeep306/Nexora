#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char w[10000][24];

static int cmp(const void *x, const void *y) {
    const char *a = x, *b = y;
    size_t la = strlen(a), lb = strlen(b);
    if (la != lb) return la < lb ? -1 : 1;
    return strcmp(a, b);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%23s", w[i]);
    qsort(w, n, sizeof w[0], cmp);
    for (int i = 0; i < n; i++) printf("%s%c", w[i], i + 1 < n ? ' ' : '\n');
    return 0;
}
