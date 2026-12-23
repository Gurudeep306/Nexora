#include <stdio.h>

static char a[100005], b[100005];
static int pi[100005];

int main(void) {
    int n;
    if (scanf("%d %100004s %100004s", &n, a, b) != 3) return 0;
    pi[0] = 0;
    for (int i = 1; i < n; i++) {
        int j = pi[i - 1];
        while (j > 0 && b[i] != b[j]) j = pi[j - 1];
        if (b[i] == b[j]) j++;
        pi[i] = j;
    }
    for (int i = 0, j = 0; i < 2 * n - 1; i++) {   /* text = a + a */
        char ch = a[i % n];
        while (j > 0 && ch != b[j]) j = pi[j - 1];
        if (ch == b[j]) j++;
        if (j == n) {
            printf("%d\n", i - n + 1);
            return 0;
        }
    }
    printf("-1\n");
    return 0;
}
