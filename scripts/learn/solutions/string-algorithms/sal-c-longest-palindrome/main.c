#include <stdio.h>
#include <string.h>

static char s[1000005], t[2000005];
static int d[2000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s), m = 2 * n + 1;
    for (int i = 0; i < m; i++) t[i] = (i % 2 == 0) ? '#' : s[i / 2];
    int l = 0, r = -1, best = 0, bi = 0;
    for (int i = 0; i < m; i++) {
        int k = 0;
        if (i <= r) k = d[l + r - i] < r - i ? d[l + r - i] : r - i;   /* start from the mirror */
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
        if (k > best) { best = k; bi = i; }   /* strictly longer: keeps the leftmost */
    }
    fwrite(s + (bi - best) / 2, 1, best, stdout);
    putchar('\n');
    return 0;
}
