#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char keys[10000][12];

static int cmpc(const void *a, const void *b) { return *(const char *) a - *(const char *) b; }
static int cmps(const void *a, const void *b) { return strcmp((const char *) a, (const char *) b); }

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) {
        scanf("%11s", keys[i]);
        qsort(keys[i], strlen(keys[i]), 1, cmpc);
    }
    qsort(keys, n, sizeof keys[0], cmps);
    int groups = 0;
    for (int i = 0; i < n; i++)
        if (i == 0 || strcmp(keys[i], keys[i - 1]) != 0) groups++;
    printf("%d\n", groups);
    return 0;
}
