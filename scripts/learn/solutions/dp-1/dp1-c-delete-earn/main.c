#include <stdio.h>

long long gain[10001];

int main(void) {
    int n;
    scanf("%d", &n);
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); gain[x] += x; }   /* all copies */
    long long prev2 = 0, prev1 = 0;
    for (int x = 1; x <= 10000; x++) {          /* the robber over values */
        long long take = prev2 + gain[x];
        long long cur = take > prev1 ? take : prev1;
        prev2 = prev1; prev1 = cur;
    }
    printf("%lld\n", prev1);
    return 0;
}
