#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char s[100005];

int main(void) {
    int q;
    if (scanf("%100004s %d", s, &q) != 2) return 0;
    int n = strlen(s);
    int (*C)[26] = calloc(n + 1, sizeof *C);        /* C[i][c]: letter c in s[0..i-1] */
    for (int i = 0; i < n; i++) {
        memcpy(C[i + 1], C[i], sizeof *C);
        C[i + 1][s[i] - 'a']++;
    }
    while (q--) {
        int l, r;
        char c;
        scanf("%d %d %c", &l, &r, &c);
        printf("%d\n", C[r + 1][c - 'a'] - C[l][c - 'a']);
    }
    return 0;
}
