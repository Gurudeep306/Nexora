#include <stdio.h>

static int n, k, seen = 0;
static char path[16];

static int go(int len) {
    if (len == n) return ++seen == k;
    for (char ch = 'a'; ch <= 'c'; ch++) {
        if (len > 0 && path[len - 1] == ch) continue;   /* neighbours must differ */
        path[len] = ch;
        if (go(len + 1)) return 1;                      /* stop at the k-th */
    }
    return 0;
}

int main(void) {
    scanf("%d %d", &n, &k);
    if (go(0)) { path[n] = '\0'; puts(path); }
    else puts("-1");
    return 0;
}
