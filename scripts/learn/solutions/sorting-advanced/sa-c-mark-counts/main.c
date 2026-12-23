#include <stdio.h>

int main(void) {
    int n, cnt[101] = {0};
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); cnt[x]++; }
    for (int m = 0; m <= 100; m++)
        if (cnt[m]) printf("%d %d\n", m, cnt[m]);
    return 0;
}
