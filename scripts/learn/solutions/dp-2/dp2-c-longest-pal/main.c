#include <stdio.h>
#include <string.h>

char s[3005];

int main(void) {
    scanf("%3004s", s);
    int n = strlen(s), bestL = 0, bestLen = 1;
    for (int c = 0; c < 2 * n - 1; c++) {
        int l = c / 2, r = l + c % 2;
        while (l >= 0 && r < n && s[l] == s[r]) { l--; r++; }
        int len = r - l - 1;                             /* s[l + 1 .. r - 1] */
        if (len > bestLen) { bestLen = len; bestL = l + 1; }   /* strict: keep the leftmost */
    }
    s[bestL + bestLen] = 0;
    printf("%s\n", s + bestL);
    return 0;
}
