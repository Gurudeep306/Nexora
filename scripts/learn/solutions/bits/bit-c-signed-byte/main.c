#include <stdio.h>

int main(void) {
    int t;
    char s[16];
    if (scanf("%d", &t) != 1) return 0;
    while (t--) {
        scanf("%s", s);
        int v = 0;
        for (int i = 0; s[i]; i++) v = v * 2 + (s[i] - '0');
        if (v >= 128) v -= 256;       /* the top bit is worth -128 */
        printf("%d\n", v);
    }
    return 0;
}
