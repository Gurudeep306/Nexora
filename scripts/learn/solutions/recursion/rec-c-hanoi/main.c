#include <stdio.h>

void hanoi(int n, char from, char via, char to) {
    if (n == 0) return;
    hanoi(n - 1, from, to, via);       /* clear the way */
    printf("%c %c\n", from, to);
    hanoi(n - 1, via, from, to);       /* bring them back on top */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    printf("%d\n", (1 << n) - 1);
    hanoi(n, 'A', 'B', 'C');
    return 0;
}
