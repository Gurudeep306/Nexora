#include <stdio.h>

long long memo[95];

long long fib(int i) {
    if (i < 2) return i;
    if (memo[i] != -1) return memo[i];          /* asked before: look it up */
    return memo[i] = fib(i - 1) + fib(i - 2);   /* first time: compute and keep */
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < 95; i++) memo[i] = -1;
    printf("%lld\n", fib(n));
    return 0;
}
