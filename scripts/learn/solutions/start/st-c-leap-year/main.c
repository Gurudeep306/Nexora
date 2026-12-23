#include <stdio.h>

int main(void) {
    long long y;
    scanf("%lld", &y);
    int leap = (y % 4 == 0 && y % 100 != 0) || y % 400 == 0;
    printf("%s\n", leap ? "YES" : "NO");
    return 0;
}
