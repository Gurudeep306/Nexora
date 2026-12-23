#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int q;
    scanf("%d", &q);
    long long *st = malloc(sizeof(long long) * (q + 1));
    int top = 0;
    char op[8];
    for (int i = 0; i < q; i++) {
        scanf("%7s", op);
        if (op[0] == 'p' && op[1] == 'u') {
            scanf("%lld", &st[top++]);
        } else if (op[0] == 'p') {
            if (top == 0) puts("EMPTY");
            else printf("%lld\n", st[--top]);
        } else if (op[0] == 't') {
            if (top == 0) puts("EMPTY");
            else printf("%lld\n", st[top - 1]);
        } else {
            printf("%d\n", top);
        }
    }
    return 0;
}
