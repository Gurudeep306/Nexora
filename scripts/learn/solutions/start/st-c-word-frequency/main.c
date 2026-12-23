#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int cmp(const void *p, const void *q) {
    return strcmp((const char *)p, (const char *)q);
}

int main(void) {
    int n;
    scanf("%d", &n);
    char (*w)[12] = malloc((size_t)n * sizeof *w);
    for (int i = 0; i < n; i++) scanf("%11s", w[i]);
    qsort(w, n, sizeof *w, cmp);      /* equal words end up next to each other */
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && strcmp(w[i], w[j]) == 0) j++;
        printf("%s %d\n", w[i], j - i);
        i = j;
    }
    free(w);
    return 0;
}
