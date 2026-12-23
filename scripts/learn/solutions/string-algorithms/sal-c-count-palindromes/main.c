#include <stdio.h>
#include <string.h>

static char s[1000005], t[2000005];
static int d[2000005];

int main(void) {
    if (scanf("%1000004s", s) != 1) return 0;
    int n = strlen(s), m = 2 * n + 1;
    for (int i = 0; i < m; i++) t[i] = (i % 2 == 0) ? '#' : s[i / 2];
    int l = 0, r = -1;
    long long total = 0;
    for (int i = 0; i < m; i++) {
        int k = 0;
        if (i <= r) k = d[l + r - i] < r - i ? d[l + r - i] : r - i;
        while (i - k - 1 >= 0 && i + k + 1 < m && t[i - k - 1] == t[i + k + 1]) k++;
        d[i] = k;
        if (i + k > r) { l = i - k; r = i + k; }
        total += (k + 1) / 2;   /* lengths k, k-2, ... at this centre */
    }
    printf("%lld\n", total);
    return 0;
}
