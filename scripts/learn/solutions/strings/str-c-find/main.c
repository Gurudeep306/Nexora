#include <stdio.h>
#include <string.h>

static char t[5005 + 8], p[5005 + 8];

int main(void) {
    if (scanf("%5005s %5005s", t, p) != 2) return 0;
    int n = (int) strlen(t), m = (int) strlen(p), ans = -1;
    for (int i = 0; i + m <= n && ans == -1; i++) {
        int j = 0;
        while (j < m && t[i + j] == p[j]) j++;
        if (j == m) ans = i;
    }
    printf("%d\n", ans);
    return 0;
}
