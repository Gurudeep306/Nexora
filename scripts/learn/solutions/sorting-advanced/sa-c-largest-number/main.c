#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char words[100000][12];
static char *ptr[100000];

static int cmp(const void *p, const void *q) {
    const char *x = *(char *const *)p, *y = *(char *const *)q;
    char xy[24], yx[24];
    strcpy(xy, x); strcat(xy, y);
    strcpy(yx, y); strcat(yx, x);
    return strcmp(yx, xy);   /* x first when xy > yx */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) { scanf("%11s", words[i]); ptr[i] = words[i]; }
    qsort(ptr, n, sizeof(char *), cmp);
    if (ptr[0][0] == '0') { puts("0"); return 0; }
    for (int i = 0; i < n; i++) fputs(ptr[i], stdout);
    putchar('\n');
    return 0;
}
