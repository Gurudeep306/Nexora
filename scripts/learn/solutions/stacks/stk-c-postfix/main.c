#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main(void) {
    int m;
    scanf("%d", &m);
    long long *st = malloc(sizeof(long long) * (m + 1));
    int top = 0;
    char tok[24];
    for (int i = 0; i < m; i++) {
        scanf("%23s", tok);
        if (tok[1] == 0 && strchr("+-*/", tok[0])) {
            long long b = st[--top], a = st[--top];
            char op = tok[0];
            st[top++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
        } else {
            st[top++] = atoll(tok);
        }
    }
    printf("%lld\n", st[0]);
    return 0;
}
