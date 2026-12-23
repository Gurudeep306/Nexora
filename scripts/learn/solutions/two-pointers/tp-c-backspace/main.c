#include <stdio.h>
#include <string.h>

static char a[200010], b[200010];

static int next_live(const char *s, int p) {
    int skip = 0;
    while (p >= 0) {
        if (s[p] == '#') skip++;
        else if (skip > 0) skip--;
        else break;
        p--;
    }
    return p;
}

int main(void) {
    if (scanf("%200005s %200005s", a, b) != 2) return 0;
    int i = strlen(a) - 1, j = strlen(b) - 1, ok;
    for (;;) {
        i = next_live(a, i);
        j = next_live(b, j);
        if (i < 0 || j < 0) { ok = i < 0 && j < 0; break; }
        if (a[i] != b[j]) { ok = 0; break; }
        i--; j--;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
