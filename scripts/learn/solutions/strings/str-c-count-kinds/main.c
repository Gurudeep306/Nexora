#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    long long letters = 0, digits = 0, spaces = 0, others = 0;
    for (int i = 0; s[i]; i++) {
        char c = s[i];
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z')) letters++;
        else if (c >= '0' && c <= '9') digits++;
        else if (c == ' ') spaces++;
        else others++;
    }
    printf("%lld %lld %lld %lld\n", letters, digits, spaces, others);
    return 0;
}
