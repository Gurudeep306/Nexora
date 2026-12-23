#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    char *M = malloc((size_t)r * c);
    for (long long i = 0; i < (long long)r * c; i++) { int x; scanf("%d", &x); M[i] = (char)x; }
    int j = c, best = 0, row = -1;
    for (int i = 0; i < r; i++)
        while (j > 0 && M[(long long)i * c + j - 1] == 1) { j--; best = c - j; row = i; }
    printf("%d %d\n", row, best);
    free(M);
    return 0;
}
