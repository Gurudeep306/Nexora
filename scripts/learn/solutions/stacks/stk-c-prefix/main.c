#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char toks[200005][14];

int main(void) {
    int m;
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%13s", toks[i]);
    long long *st = malloc(sizeof(long long) * (m + 1));
    int top = 0;
    for (int i = m - 1; i >= 0; i--) {
        char *t = toks[i];
        if (t[1] == 0 && strchr("+-*/", t[0])) {
            long long a = st[--top], b = st[--top];
            char op = t[0];
            st[top++] = op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b;
        } else {
            st[top++] = atoll(t);
        }
    }
    printf("%lld\n", st[0]);
    return 0;
}
