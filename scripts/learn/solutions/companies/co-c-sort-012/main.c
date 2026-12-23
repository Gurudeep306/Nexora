#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int cnt[3] = {0, 0, 0};
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); cnt[x]++; }
    int first = 1;
    for (int v = 0; v < 3; v++)
        for (int k = 0; k < cnt[v]; k++) { printf(first ? "%d" : " %d", v); first = 0; }   /* cnt[v] copies of v */
    printf("\n");
    return 0;
}
