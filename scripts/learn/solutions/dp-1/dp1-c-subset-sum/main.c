#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n, t;
    scanf("%d %d", &n, &t);
    char *can = calloc(t + 1, 1);                   /* can[s]: some subset makes s */
    can[0] = 1;
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        for (int s = t; s >= x; s--)                /* downward: each number at most once */
            if (can[s - x]) can[s] = 1;
    }
    puts(can[t] ? "YES" : "NO");
    free(can);
    return 0;
}
