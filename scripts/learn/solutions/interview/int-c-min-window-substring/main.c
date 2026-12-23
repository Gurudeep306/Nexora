#include <stdio.h>
#include <string.h>

static char a[100005], b[100005];

int main(void) {
    if (scanf("%100004s %100004s", a, b) != 2) return 0;
    int need[26] = {0}, n = strlen(a), m = strlen(b);
    for (int i = 0; i < m; i++) need[b[i] - 'a']++;
    int missing = m, left = 0, bestL = -1, bestLen = n + 1;
    for (int r = 0; r < n; r++) {
        if (need[a[r] - 'a']-- > 0) missing--;                 /* a needed copy arrived */
        if (missing == 0) {
            while (need[a[left] - 'a'] < 0) need[a[left++] - 'a']++;   /* drop extras on the left */
            if (r - left + 1 < bestLen) { bestLen = r - left + 1; bestL = left; }   /* strictly shorter */
            need[a[left++] - 'a']++; missing++;                /* break it and look further */
        }
    }
    if (bestL < 0) printf("-\n");
    else printf("%.*s\n", bestLen, a + bestL);
    return 0;
}
