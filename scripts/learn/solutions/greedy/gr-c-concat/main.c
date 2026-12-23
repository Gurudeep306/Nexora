#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char buf[100005][12];
static int cmp(const void *a, const void *b) {
    const char *x = (const char *)a, *y = (const char *)b;
    char p[24], q[24];
    strcpy(p, x); strcat(p, y);
    strcpy(q, y); strcat(q, x);
    return -strcmp(p, q);                       /* x first if x+y is larger */
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) scanf("%11s", buf[i]);
    qsort(buf, n, sizeof(buf[0]), cmp);
    if (buf[0][0] == '0') { puts("0"); return 0; }   /* every number was zero */
    for (int i = 0; i < n; i++) fputs(buf[i], stdout);
    putchar('\n');
    return 0;
}
