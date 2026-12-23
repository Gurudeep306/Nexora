#include <stdio.h>

int main(void) {
    int mask, count = 0;
    scanf("%d", &mask);
    for (int sub = mask;; sub = (sub - 1) & mask) { count++; if (sub == 0) break; }
    printf("%d\n", count);
    for (int sub = mask, first = 1;; sub = (sub - 1) & mask) {
        printf(first ? "%d" : " %d", sub);
        first = 0;
        if (sub == 0) break;
    }
    printf("\n");
    return 0;
}
