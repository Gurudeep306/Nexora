#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int *a = malloc(sizeof(int) * (n + 1));
    for (int i = 0; i <= n; i++) scanf("%d", &a[i]);
    int slow = a[0], fast = a[a[0]];
    while (slow != fast) { slow = a[slow]; fast = a[a[fast]]; }   /* phase 1: meet inside the cycle */
    slow = 0;                                                     /* phase 2: restart at position 0 */
    while (slow != fast) { slow = a[slow]; fast = a[fast]; }      /* meet at the cycle's entrance */
    printf("%d\n", slow);
    free(a);
    return 0;
}
