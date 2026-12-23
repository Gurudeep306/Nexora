#include <stdio.h>
#include <string.h>

static long long parse(const char *s) {
    int i = 0;
    while (s[i] == ' ') i++;                                 /* 1. spaces */
    int sign = 1;
    if (s[i] == '+' || s[i] == '-') sign = s[i++] == '-' ? -1 : 1;   /* 2. one sign */
    long long v = 0;
    while (s[i] >= '0' && s[i] <= '9') {                     /* 3. digits, capped at 2^31 */
        v = v * 10 + (s[i++] - '0');
        if (v > 2147483648LL) v = 2147483648LL;
    }
    v *= sign;                                               /* 4. clamp */
    if (v < -2147483648LL) v = -2147483648LL;
    if (v > 2147483647LL) v = 2147483647LL;
    return v;
}

int main(void) {
    char line[256];
    int q;
    if (!fgets(line, sizeof line, stdin) || sscanf(line, "%d", &q) != 1) return 0;
    for (int k = 0; k < q; k++) {
        if (!fgets(line, sizeof line, stdin)) line[0] = 0;
        line[strcspn(line, "\r\n")] = 0;
        printf("%lld\n", parse(line));
    }
    return 0;
}
