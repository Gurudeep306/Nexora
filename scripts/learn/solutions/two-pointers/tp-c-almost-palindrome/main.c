#include <stdio.h>
#include <string.h>

static char s[200010];

static int is_pal(int i, int j) {
    while (i < j) if (s[i++] != s[j--]) return 0;
    return 1;
}

int main(void) {
    if (scanf("%200005s", s) != 1) return 0;
    int lo = 0, hi = strlen(s) - 1, ok = 1;
    while (lo < hi) {
        if (s[lo] != s[hi]) { ok = is_pal(lo + 1, hi) || is_pal(lo, hi - 1); break; }
        lo++; hi--;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
