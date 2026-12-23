#include <stdio.h>

int main(void) {
    int n;
    scanf("%d", &n);
    int k = 1;                       /* never reset: rows continue the count */
    for (int i = 1; i <= n; i++)
        for (int j = 1; j <= i; j++) printf("%d%c", k++, j < i ? ' ' : '\n');
    return 0;
}
