#include <stdio.h>

static int val(char c) {
    switch (c) {
        case 'I': return 1; case 'V': return 5; case 'X': return 10; case 'L': return 50;
        case 'C': return 100; case 'D': return 500; default: return 1000;
    }
}

int main(void) {
    char s[32];
    if (scanf("%31s", s) != 1) return 0;
    int total = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i + 1] && val(s[i]) < val(s[i + 1])) total -= val(s[i]);
        else total += val(s[i]);
    }
    printf("%d\n", total);
    return 0;
}
