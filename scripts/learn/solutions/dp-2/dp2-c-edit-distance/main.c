#include <stdio.h>
#include <string.h>

char a[2005], b[2005];
int prv[2005], cur[2005];

int main(void) {
    scanf("%2004s %2004s", a, b);
    int n = strlen(a), m = strlen(b);
    for (int j = 0; j <= m; j++) prv[j] = j;                  /* insert j letters */
    for (int i = 1; i <= n; i++) {
        cur[0] = i;                                           /* delete i letters */
        for (int j = 1; j <= m; j++) {
            if (a[i - 1] == b[j - 1]) { cur[j] = prv[j - 1]; continue; }   /* keep */
            int best = prv[j];
            if (cur[j - 1] < best) best = cur[j - 1];
            if (prv[j - 1] < best) best = prv[j - 1];
            cur[j] = best + 1;                                /* delete, insert, replace */
        }
        memcpy(prv, cur, sizeof(int) * (m + 1));
    }
    printf("%d\n", prv[m]);
    return 0;
}
