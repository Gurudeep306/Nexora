#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char codes[100000][12];
static char *ptr[100000];

static int cmp(const void *p, const void *q) {
    return strcmp(*(char *const *)p, *(char *const *)q);
}

int main(void) {
    int n, L;
    if (scanf("%d %d", &n, &L) != 2) return 0;
    for (int i = 0; i < n; i++) { scanf("%11s", codes[i]); ptr[i] = codes[i]; }
    qsort(ptr, n, sizeof(char *), cmp);
    for (int i = 0; i < n; i++) puts(ptr[i]);
    return 0;
}
