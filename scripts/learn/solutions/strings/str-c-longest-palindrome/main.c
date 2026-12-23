#include <stdio.h>
#include <string.h>

static char s[3000 + 8];

int main(void) {
    if (scanf("%3000s", s) != 1) return 0;
    int n = (int) strlen(s), bestL = 0, bestLen = 1;
    for (int c = 0; c < n; c++) {
        for (int e = 0; e < 2; e++) {
            int lo = c, hi = c + e;
            while (lo >= 0 && hi < n && s[lo] == s[hi]) { lo--; hi++; }
            int len = hi - lo - 1;
            if (len > bestLen || (len == bestLen && lo + 1 < bestL)) { bestL = lo + 1; bestLen = len; }
        }
    }
    printf("%.*s\n", bestLen, s + bestL);
    return 0;
}
