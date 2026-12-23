#include <stdio.h>
#include <string.h>

static char a[10005 + 8], b[10005 + 8], out[10010 + 8];

int main(void) {
    if (scanf("%10005s %10005s", a, b) != 2) return 0;
    int i = (int) strlen(a) - 1, j = (int) strlen(b) - 1, carry = 0, w = 0;
    while (i >= 0 || j >= 0 || carry) {
        int sum = carry;
        if (i >= 0) sum += a[i--] - '0';
        if (j >= 0) sum += b[j--] - '0';
        out[w++] = (char) ('0' + sum % 10);
        carry = sum / 10;
    }
    for (int k = w - 1; k >= 0; k--) putchar(out[k]);
    putchar('\n');
    return 0;
}
