#include <stdio.h>
#include <string.h>

static int out[4], q;
static int idx(char c) { return c == 'Q' ? 0 : c == 'W' ? 1 : c == 'E' ? 2 : 3; }
static int ok(void) { return out[0] <= q && out[1] <= q && out[2] <= q && out[3] <= q; }

int main(void) {
    static char s[1100000];
    if (scanf("%1099999s", s) != 1) return 0;
    int n = strlen(s);
    q = n / 4;
    for (int i = 0; i < n; i++) out[idx(s[i])]++;
    if (ok()) { printf("0\n"); return 0; }
    int l = 0, best = n;
    for (int r = 0; r < n; r++) {
        out[idx(s[r])]--;
        while (l < n && ok()) {
            if (r - l + 1 < best) best = r - l + 1;
            out[idx(s[l++])]++;
        }
    }
    printf("%d\n", best);
    return 0;
}
