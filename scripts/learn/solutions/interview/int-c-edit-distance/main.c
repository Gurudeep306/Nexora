#include <stdio.h>
#include <string.h>

static char a[2005], b[2005];
static int prev[2005], cur[2005];

int main(void) {
    if (scanf("%2004s %2004s", a, b) != 2) return 0;
    int n = strlen(a), m = strlen(b);
    for (int j = 0; j <= m; j++) prev[j] = j;               /* "" -> first j letters: j inserts */
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                         /* first i letters -> "": i deletes */
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) cur[j] = prev[j - 1]; /* last letters match: free */
            else {
                int best = prev[j - 1];                     /* replace */
                if (prev[j] < best) best = prev[j];         /* delete */
                if (cur[j - 1] < best) best = cur[j - 1];   /* insert */
                cur[j] = best + 1;
            }
        }
        memcpy(prev, cur, sizeof(int) * (m + 1));
    }
    printf("%d\n", prev[m]);
    return 0;
}
