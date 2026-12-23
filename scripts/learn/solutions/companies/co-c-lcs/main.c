#include <stdio.h>
#include <string.h>

static char a[1505], b[1505];
static int prev[1505], cur[1505];

int main(void) {
    if (scanf("%1504s %1504s", a, b) != 2) return 0;
    int n = strlen(a), m = strlen(b);
    for (int i = 0; i < n; i++) {
        for (int j = 1; j <= m; j++) {
            if (a[i] == b[j - 1]) cur[j] = prev[j - 1] + 1;          /* the two last letters match */
            else cur[j] = prev[j] > cur[j - 1] ? prev[j] : cur[j - 1];   /* drop one of them */
        }
        memcpy(prev, cur, sizeof(int) * (m + 1));
    }
    printf("%d\n", prev[m]);
    return 0;
}
