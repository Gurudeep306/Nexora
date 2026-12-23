#include <stdio.h>
#include <string.h>

static char s[1000];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    int i = 0;
    while (s[i] == ' ') i++;
    long long sign = 1, value = 0;
    if (s[i] == '+' || s[i] == '-') { sign = s[i] == '-' ? -1 : 1; i++; }
    const long long CAP = 1LL << 31;
    while (s[i] >= '0' && s[i] <= '9') {
        value = value * 10 + (s[i] - '0');
        if (value > CAP) value = CAP;
        i++;
    }
    long long r = sign * value;
    if (r > CAP - 1) r = CAP - 1;
    if (r < -CAP) r = -CAP;
    printf("%lld\n", r);
    return 0;
}
