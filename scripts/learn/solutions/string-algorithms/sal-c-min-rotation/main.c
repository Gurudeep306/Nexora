#include <stdio.h>
#include <string.h>

static char s[1000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s), i = 0, j = 1, k = 0;   /* two candidate starts, k letters agree */
    while (i < n && j < n && k < n) {
        char a = s[(i + k) % n], b = s[(j + k) % n];
        if (a == b) { k++; continue; }
        if (a > b) i += k + 1;   /* i .. i+k all lose */
        else j += k + 1;
        if (i == j) j++;
        k = 0;
    }
    int st = i < j ? i : j;
    fwrite(s + st, 1, n - st, stdout);
    fwrite(s, 1, st, stdout);
    putchar('\n');
    return 0;
}
