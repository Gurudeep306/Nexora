#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *a, const void *b) { return strcmp(*(char *const *)a, *(char *const *)b); }

int main(void) {
    int n; scanf("%d", &n);
    char **prods = malloc(sizeof(char *) * n);
    for (int i = 0; i < n; i++) { prods[i] = malloc(24); scanf("%23s", prods[i]); }
    static char w[1024], pre[1024];
    scanf("%1023s", w);
    qsort(prods, n, sizeof(char *), cmp);
    int L = strlen(w);
    for (int i = 1; i <= L; i++) {
        memcpy(pre, w, i); pre[i] = 0;
        int lo = 0, hi = n;                              /* first word >= prefix */
        while (lo < hi) { int mid = (lo + hi) / 2; if (strcmp(prods[mid], pre) < 0) lo = mid + 1; else hi = mid; }
        int got = 0;
        for (int k = lo; k < n && k < lo + 3 && strncmp(prods[k], pre, i) == 0; k++) {
            if (got) putchar(' ');
            fputs(prods[k], stdout);
            got++;
        }
        puts(got ? "" : "-");
    }
    return 0;
}
