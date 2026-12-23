#include <stdio.h>
#include <string.h>

static char a[200005], b[200005];

int main(void) {
    if (scanf("%200004s %200004s", a, b) != 2) return 0;
    int n = (int)strlen(a);
    if (n != (int)strlen(b)) { puts("NO"); return 0; }
    int st[26] = {0}, ts[26] = {0};                 /* letter + 1 it maps to, 0 = unmapped */
    for (int i = 0; i < n; i++) {
        int x = a[i] - 'a', y = b[i] - 'a';
        if (!st[x] && !ts[y]) { st[x] = y + 1; ts[y] = x + 1; }
        else if (st[x] != y + 1 || ts[y] != x + 1) { puts("NO"); return 0; }
    }
    puts("YES");
    return 0;
}
