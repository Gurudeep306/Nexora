#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * n);
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int s;
    scanf("%d", &s);
    char *seen = calloc(n, 1);
    int *q = malloc(sizeof(int) * n);
    int head = 0, tail = 0;
    seen[s] = 1;
    q[tail++] = s;
    while (head < tail) {
        int i = q[head++];
        if (a[i] == 0) { printf("YES\n"); return 0; }
        int js[2] = {i - a[i], i + a[i]}; /* the only two moves from i */
        for (int k = 0; k < 2; k++) {
            int j = js[k];
            if (j >= 0 && j < n && !seen[j]) { seen[j] = 1; q[tail++] = j; }
        }
    }
    printf("NO\n");
    return 0;
}
