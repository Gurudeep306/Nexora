#include <stdio.h>
#include <string.h>

static int n, pal[24][24];
static char s[32];

static long long go(int i) {
    if (i == n) return 1;
    long long total = 0;
    for (int j = i; j < n; j++)
        if (pal[i][j]) total += go(j + 1);        /* first piece s[i..j], then cut the rest */
    return total;
}

int main(void) {
    scanf("%s", s);
    n = (int)strlen(s);
    for (int i = n - 1; i >= 0; i--)
        for (int j = i; j < n; j++)
            pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
    printf("%lld\n", go(0));
    return 0;
}
