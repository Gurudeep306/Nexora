#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, k;
    scanf("%d %d", &n, &k);
    char (*vals)[8] = calloc((size_t)n + 2, 8);
    int ptr = 1;
    while (k--) {
        int id;
        scanf("%d", &id);
        scanf("%7s", vals[id]);
        int any = 0;
        while (ptr <= n && vals[ptr][0]) {             /* release the run that is ready */
            if (any) putchar(' ');
            fputs(vals[ptr++], stdout);
            any = 1;
        }
        if (!any) putchar('-');
        putchar('\n');
    }
    free(vals);
    return 0;
}
