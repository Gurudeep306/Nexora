#include <stdio.h>

int n, k, cur[20];

void go(int start, int len) {
    if (len == k) {
        for (int i = 0; i < k; i++) printf("%d%c", cur[i], i + 1 < k ? ' ' : '\n');
        return;
    }
    for (int x = start; x <= n && n - x + 1 >= k - len; x++) {
        cur[len] = x;
        go(x + 1, len + 1);
    }
}

int main(void) {
    if (scanf("%d %d", &n, &k) != 2) return 0;
    go(1, 0);
    return 0;
}
