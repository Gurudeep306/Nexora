#include <stdio.h>

int main(void) {
    char s[128];
    scanf("%127s", s);
    long long st[128];
    int top = 1;
    st[0] = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == '(') st[top++] = 0;
        else {
            long long v = st[--top];
            st[top - 1] += 2 * v > 1 ? 2 * v : 1;
        }
    }
    printf("%lld\n", st[0]);
    return 0;
}
