#include <stdio.h>

char can[10001];

int main(void) {
    int n, a[200], total = 0;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { scanf("%d", &a[i]); total += a[i]; }
    if (total % 2) { puts("NO"); return 0; }
    int half = total / 2;
    can[0] = 1;
    for (int i = 0; i < n; i++)
        for (int s = half; s >= a[i]; s--) if (can[s - a[i]]) can[s] = 1;
    puts(can[half] ? "YES" : "NO");                /* the rest makes the other half */
    return 0;
}
