#include <stdio.h>
#include <ctype.h>

static char s[200010];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) return 0;
    long long depth = 0, total = 0;
    int i = 0;
    while (s[i] && s[i] != '\n') {
        char c = s[i];
        if (c == '[') { depth++; i++; }                 /* a call would start here */
        else if (c == ']') { depth--; i++; }            /* ...and return here */
        else if (c == '-' || isdigit((unsigned char)c)) {
            int sign = 1;
            if (c == '-') { sign = -1; i++; }
            long long v = 0;
            while (isdigit((unsigned char)s[i])) v = v * 10 + (s[i++] - '0');
            total += sign * v * depth;
        } else i++;                                     /* commas, '\r' */
    }
    printf("%lld\n", total);
    return 0;
}
