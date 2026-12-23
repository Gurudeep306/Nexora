#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int q;
    scanf("%d", &q);
    long long *in = malloc(sizeof(long long) * q), *out = malloc(sizeof(long long) * q);
    int ni = 0, no = 0;                                 /* sizes of the two stacks */
    char op[10];
    while (q--) {
        scanf("%9s", op);
        if (op[0] == 'e') {
            scanf("%lld", &in[ni++]);
        } else if (op[0] == 's') {
            printf("%d\n", ni + no);
        } else {
            if (no == 0) while (ni) out[no++] = in[--ni];   /* pour only when out is empty */
            if (no == 0) puts("EMPTY");
            else if (op[0] == 'd') printf("%lld\n", out[--no]);
            else printf("%lld\n", out[no - 1]);
        }
    }
    free(in);
    free(out);
    return 0;
}
