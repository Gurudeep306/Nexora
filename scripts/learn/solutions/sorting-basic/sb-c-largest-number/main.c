#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *p, const void *q) {
    const char *x = *(const char *const *)p, *y = *(const char *const *)q;
    char xy[24], yx[24];
    strcpy(xy, x); strcat(xy, y);
    strcpy(yx, y); strcat(yx, x);
    return strcmp(yx, xy);                             /* x first when xy is bigger */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    char **s = malloc(sizeof(char *) * n);
    char *pool = malloc((size_t)n * 12);
    for (int i = 0; i < n; i++) { s[i] = pool + (size_t)i * 12; scanf("%11s", s[i]); }
    qsort(s, n, sizeof(char *), cmp);
    if (strcmp(s[0], "0") == 0) { printf("0\n"); return 0; }
    for (int i = 0; i < n; i++) fputs(s[i], stdout);
    putchar('\n');
    return 0;
}
