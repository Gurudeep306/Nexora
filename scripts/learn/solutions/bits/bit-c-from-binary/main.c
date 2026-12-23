#include <stdio.h>

int main(void) {
    int t;
    char s[80];
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        scanf("%s", s);
        unsigned long long v = 0;
        for (int i = 0; s[i]; i++) v = v << 1 | (unsigned)(s[i] - '0');
        printf("%llu\n", v);
    }
    return 0;
}
