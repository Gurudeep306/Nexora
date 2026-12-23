#include <stdio.h>

int main(void) {
    long long n;
    scanf("%lld", &n);
    printf("%s\n", n % 2 == 0 ? "Even" : "Odd");   /* == 0 works for negatives */
    return 0;
}
