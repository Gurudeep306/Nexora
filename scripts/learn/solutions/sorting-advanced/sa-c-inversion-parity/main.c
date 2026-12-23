#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *p = malloc(sizeof(int) * (n + 1));
    char *seen = calloc(n + 1, 1);
    for (int i = 1; i <= n; i++) scanf("%d", &p[i]);
    int cycles = 0;
    for (int i = 1; i <= n; i++) {
        if (seen[i]) continue;
        cycles++;
        for (int j = i; !seen[j]; j = p[j]) seen[j] = 1;
    }
    puts((n - cycles) % 2 == 0 ? "EVEN" : "ODD");
    return 0;
}
