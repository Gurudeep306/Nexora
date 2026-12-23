#include <stdio.h>
#include <string.h>

static char a[100005 + 8], b[100005 + 8], out[200010 + 8];

int main(void) {
    if (scanf("%100005s %100005s", a, b) != 2) return 0;
    int n = (int) strlen(a), m = (int) strlen(b), w = 0;
    for (int i = 0; i < n || i < m; i++) {
        if (i < n) out[w++] = a[i];
        if (i < m) out[w++] = b[i];
    }
    out[w] = '\0';
    puts(out);
    return 0;
}
