#include <stdio.h>

static char s[200005];
static int st[200006];

int main(void) {
    scanf("%200000s", s);
    int top = 0, best = 0;
    st[top++] = -1;
    for (int i = 0; s[i]; i++) {
        if (s[i] == '(') { st[top++] = i; continue; }
        top--;
        if (top == 0) st[top++] = i;
        else if (i - st[top - 1] > best) best = i - st[top - 1];
    }
    printf("%d\n", best);
    return 0;
}
