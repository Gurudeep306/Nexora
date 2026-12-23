#include <stdio.h>
#include <string.h>

static char a[100005 + 8], b[100005 + 8];

int main(void) {
    if (scanf("%100005s %100005s", a, b) != 2) return 0;
    int f[26], g[26];
    for (int k = 0; k < 26; k++) f[k] = g[k] = -1;
    int ok = strlen(a) == strlen(b);
    for (int i = 0; ok && a[i]; i++) {
        int x = a[i] - 'a', y = b[i] - 'a';
        if ((f[x] != -1 && f[x] != y) || (g[y] != -1 && g[y] != x)) ok = 0;
        f[x] = y;
        g[y] = x;
    }
    puts(ok ? "YES" : "NO");
    return 0;
}
