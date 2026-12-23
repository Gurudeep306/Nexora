#include <stdio.h>
#include <string.h>

static char s[200005], p[200005];
static int need[26], win[26], diff;

static void change(int c, int d) {                               /* only the changed letter can flip */
    if (need[c] != win[c]) diff--;
    win[c] += d;
    if (need[c] != win[c]) diff++;
}

int main(void) {
    if (scanf("%200004s %200004s", s, p) != 2) return 0;
    int n = strlen(s), m = strlen(p), any = 0;
    if (m > n) { printf("-1\n"); return 0; }
    for (int i = 0; i < m; i++) { need[p[i] - 'a']++; win[s[i] - 'a']++; }
    for (int c = 0; c < 26; c++) if (need[c] != win[c]) diff++;  /* letters whose counts disagree */
    if (!diff) { printf("0"); any = 1; }
    for (int i = m; i < n; i++) {
        change(s[i] - 'a', 1);                                   /* the new letter enters */
        change(s[i - m] - 'a', -1);                              /* the oldest letter leaves */
        if (!diff) { printf(any ? " %d" : "%d", i - m + 1); any = 1; }
    }
    printf(any ? "\n" : "-1\n");
    return 0;
}
