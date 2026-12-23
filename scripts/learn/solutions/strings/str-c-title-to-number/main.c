#include <stdio.h>

int main(void) {
    char s[16];
    if (scanf("%15s", s) != 1) return 0;
    long long n = 0;
    for (int i = 0; s[i]; i++) n = n * 26 + (s[i] - 'A' + 1);
    printf("%lld\n", n);
    return 0;
}
