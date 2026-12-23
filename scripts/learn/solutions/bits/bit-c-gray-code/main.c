#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    char s[16];
    for (int i = 0; i < (1 << n); i++) {
        int g = i ^ (i >> 1);
        for (int b = n - 1; b >= 0; b--) s[n - 1 - b] = (g >> b & 1) ? '1' : '0';
        s[n] = '\0';
        puts(s);
    }
    return 0;
}
