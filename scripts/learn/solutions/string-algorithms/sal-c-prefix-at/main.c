#include <stdio.h>
#include <string.h>

static char p[200005], t[200005], s[400010];
static int z[400010];

int main(void) {
    if (scanf("%200004s %200004s", p, t) != 2) return 0;
    int m = strlen(p);
    strcpy(s, p);
    s[m] = '#';
    strcpy(s + m + 1, t);
    int n = strlen(s), l = 0, r = 0;
    for (int i = 1; i < n; i++) {
        z[i] = 0;
        if (i < r) z[i] = (r - i < z[i - l]) ? r - i : z[i - l];
        while (i + z[i] < n && s[z[i]] == s[i + z[i]]) z[i]++;
        if (i + z[i] > r) { l = i; r = i + z[i]; }
    }
    for (int i = m + 1; i < n; i++) printf(i > m + 1 ? " %d" : "%d", z[i]);
    printf("\n");
    return 0;
}
