#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* give each distinct word a number (sort, then rank), then compare the two shapes */
#define MAXW 10005
static char pat[MAXW + 5], line[1 << 20], *w[MAXW];
static int ord[MAXW], id[MAXW];

static int cmpw(const void *a, const void *b) { return strcmp(w[*(const int *)a], w[*(const int *)b]); }

int main(void) {
    if (!fgets(pat, sizeof pat, stdin) || !fgets(line, sizeof line, stdin)) return 0;
    int n = 0, m = 0;
    while (pat[n] >= 'a' && pat[n] <= 'z') n++;
    for (char *t = strtok(line, " \t\r\n"); t; t = strtok(NULL, " \t\r\n")) {
        if (m == MAXW) { puts("NO"); return 0; }
        w[m++] = t;
    }
    if (n != m) { puts("NO"); return 0; }
    for (int i = 0; i < m; i++) ord[i] = i;
    qsort(ord, m, sizeof(int), cmpw);
    for (int i = 0, r = -1; i < m; i++) {
        if (i == 0 || strcmp(w[ord[i]], w[ord[i - 1]]) != 0) r++;
        id[ord[i]] = r;                               /* equal words share a number */
    }
    int lw[26], wl[MAXW];
    for (int i = 0; i < 26; i++) lw[i] = -1;
    for (int i = 0; i < m; i++) wl[i] = -1;
    for (int i = 0; i < n; i++) {
        int c = pat[i] - 'a', x = id[i];
        if (lw[c] < 0 && wl[x] < 0) { lw[c] = x; wl[x] = c; }
        else if (lw[c] != x || wl[x] != c) { puts("NO"); return 0; }
    }
    puts("YES");
    return 0;
}
