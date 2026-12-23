#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int v(char ch) { return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u'; }

int main(void) {
    int k;
    static char s[1100000];
    if (scanf("%d %1099999s", &k, s) != 2) return 0;
    int n = strlen(s), c = 0;
    for (int i = 0; i < k; i++) c += v(s[i]);
    int best = c;
    for (int r = k; r < n; r++) {
        c += v(s[r]) - v(s[r - k]);
        if (c > best) best = c;
    }
    printf("%d\n", best);
    return 0;
}
