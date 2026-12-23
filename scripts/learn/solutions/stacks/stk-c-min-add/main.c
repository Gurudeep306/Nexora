#include <stdio.h>

static char s[200005];

int main(void) {
    scanf("%200000s", s);
    long long open = 0, add = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == '(') open++;
        else if (open > 0) open--;
        else add++;
    }
    printf("%lld\n", open + add);
    return 0;
}
