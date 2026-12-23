#include <stdio.h>

static char a[100005 + 8], b[100005 + 8];

int main(void) {
    if (scanf("%100005s %100005s", a, b) != 2) return 0;
    int i = 0;
    while (a[i] && b[i] && a[i] == b[i]) i++;
    char r;
    if (!a[i] && !b[i]) r = '=';
    else if (!a[i]) r = '<';
    else if (!b[i]) r = '>';
    else r = a[i] < b[i] ? '<' : '>';
    printf("%c\n", r);
    return 0;
}
