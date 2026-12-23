#include <stdio.h>

static char s[100005 + 8];

int main(void) {
    if (scanf("%100005s", s) != 1) return 0;
    long long total = 0, cur = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] >= '0' && s[i] <= '9') cur = cur * 10 + (s[i] - '0');
        else { total += cur; cur = 0; }
    }
    printf("%lld\n", total + cur);
    return 0;
}
