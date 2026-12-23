#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int q;
    static char home[32], op[12];
    scanf("%31s %d", home, &q);
    char (*hist)[24] = malloc((size_t)(q + 1) * 24);
    strcpy(hist[0], home);
    int cur = 0, last = 0, printed = 0;
    while (q--) {
        scanf("%11s", op);
        if (strcmp(op, "visit") == 0) {
            scanf("%23s", hist[++cur]);
            last = cur;                       /* forward history is gone */
        } else {
            int k; scanf("%d", &k);
            if (op[0] == 'b') cur = cur - k < 0 ? 0 : cur - k;
            else cur = cur + k > last ? last : cur + k;
            puts(hist[cur]);
            printed = 1;
        }
    }
    if (!printed) puts("NONE");
    free(hist);
    return 0;
}
