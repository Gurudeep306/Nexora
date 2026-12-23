#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int need[26], have[26], ok;

static void change(int c, int d) {
    if (have[c] == need[c]) ok--;
    have[c] += d;
    if (have[c] == need[c]) ok++;
}

int main(void) {
    static char s[1100000], p[1100000];
    if (scanf("%1099999s %1099999s", s, p) != 2) return 0;
    int n = strlen(s), m = strlen(p);
    for (int i = 0; i < m; i++) need[p[i] - 'a']++;
    for (int c = 0; c < 26; c++) ok += need[c] == 0;
    int *out = malloc(sizeof(int) * (n + 1)), cnt = 0;
    for (int r = 0; r < n; r++) {
        change(s[r] - 'a', 1);
        if (r >= m) change(s[r - m] - 'a', -1);
        if (r >= m - 1 && ok == 26) out[cnt++] = r - m + 1;
    }
    printf("%d\n", cnt);
    for (int i = 0; i < cnt; i++) printf(i + 1 < cnt ? "%d " : "%d\n", out[i]);
    return 0;
}
