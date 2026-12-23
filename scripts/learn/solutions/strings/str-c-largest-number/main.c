#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char v[10000][12];

static int cmp(const void *x, const void *y) {
    char ab[24], ba[24];
    strcpy(ab, x); strcat(ab, y);
    strcpy(ba, y); strcat(ba, x);
    return strcmp(ba, ab);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) scanf("%11s", v[i]);
    qsort(v, n, sizeof v[0], cmp);
    if (v[0][0] == '0') { puts("0"); return 0; }
    for (int i = 0; i < n; i++) fputs(v[i], stdout);
    putchar('\n');
    return 0;
}
