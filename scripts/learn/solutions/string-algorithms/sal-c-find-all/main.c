#include <stdio.h>
#include <string.h>

static char t[200005], p[200005];
static int pi[200005];

int main(void) {
    if (scanf("%200004s %200004s", t, p) != 2) return 0;
    int n = strlen(t), m = strlen(p);
    pi[0] = 0;
    for (int i = 1; i < m; i++) {
        int j = pi[i - 1];
        while (j > 0 && p[i] != p[j]) j = pi[j - 1];
        if (p[i] == p[j]) j++;
        pi[i] = j;
    }
    static int out[200005];
    int k = 0;
    for (int i = 0, j = 0; i < n; i++) {
        while (j > 0 && t[i] != p[j]) j = pi[j - 1];
        if (t[i] == p[j]) j++;
        if (j == m) {              /* a full match ends at i */
            out[k++] = i - m + 1;
            j = pi[j - 1];         /* overlapping matches */
        }
    }
    printf("%d\n", k);
    for (int i = 0; i < k; i++) printf(i ? " %d" : "%d", out[i]);
    printf("\n");
    return 0;
}
