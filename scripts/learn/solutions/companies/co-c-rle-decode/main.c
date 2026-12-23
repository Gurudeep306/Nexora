#include <stdio.h>
#include <ctype.h>

static char t[2000005];
static char out[100005];

int main(void) {
    if (scanf("%2000004s", t) != 1) return 0;
    int m = 0;
    for (int i = 0; t[i]; ) {
        char ch = t[i++];
        long k = 0;
        while (isdigit((unsigned char)t[i])) k = k * 10 + (t[i++] - '0');   /* all the digits */
        while (k-- > 0) out[m++] = ch;
    }
    out[m] = 0;
    printf("%s\n", out);
    return 0;
}
