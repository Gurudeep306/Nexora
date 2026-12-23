#include <stdio.h>
#include <string.h>

static char s[3000 + 8];

int main(void) {
    if (scanf("%3000s", s) != 1) return 0;
    int n = (int) strlen(s);
    long long total = 0;
    for (int c = 0; c < n; c++)
        for (int e = 0; e < 2; e++)
            for (int lo = c, hi = c + e; lo >= 0 && hi < n && s[lo] == s[hi]; lo--, hi++) total++;
    printf("%lld\n", total);
    return 0;
}
