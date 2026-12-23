#include <stdio.h>

static void row(int n, int i) {
    for (int s = 0; s < n - i; s++) putchar(' ');
    for (int k = 0; k < 2 * i - 1; k++) putchar('*');
    putchar('\n');
}

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 1; i <= n; i++) row(n, i);
    for (int i = n - 1; i >= 1; i--) row(n, i);
    return 0;
}
