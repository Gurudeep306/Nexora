#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *p, const void *q) {
    const char *x = *(const char *const *)p, *y = *(const char *const *)q;
    size_t a = strlen(x), b = strlen(y);
    if (a != b) return a < b ? -1 : 1;
    return strcmp(x, y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    static char pool[1100000 + 200000];
    char **w = malloc(sizeof(char *) * n);
    size_t used = 0;
    for (int i = 0; i < n; i++) {
        w[i] = pool + used;
        scanf("%s", w[i]);
        used += strlen(w[i]) + 1;
    }
    qsort(w, n, sizeof(char *), cmp);
    for (int i = 0; i < n; i++) puts(w[i]);
    return 0;
}
