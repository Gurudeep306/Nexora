#include <stdio.h>

int main(void) {
    long long a, count = 0;
    const long long notes[] = {2000, 500, 200, 100, 50, 20, 10, 5, 2, 1};
    scanf("%lld", &a);
    for (int i = 0; i < 10; i++) {
        count += a / notes[i];   /* as many of this note as fit */
        a %= notes[i];           /* what is still owed */
    }
    printf("%lld\n", count);
    return 0;
}
