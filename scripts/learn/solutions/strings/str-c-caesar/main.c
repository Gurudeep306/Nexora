#include <stdio.h>
#include <string.h>

static char s[100005 + 8];

int main(void) {
    long long k;
    if (scanf("%lld", &k) != 1) return 0;
    k %= 26;
    int ch;
    while ((ch = getchar()) != '\n' && ch != EOF) {}
    if (!fgets(s, sizeof s, stdin)) s[0] = '\0';
    s[strcspn(s, "\r\n")] = '\0';
    for (int i = 0; s[i]; i++) {
        if (s[i] >= 'a' && s[i] <= 'z') s[i] = (char) ('a' + (s[i] - 'a' + k) % 26);
        else if (s[i] >= 'A' && s[i] <= 'Z') s[i] = (char) ('A' + (s[i] - 'A' + k) % 26);
    }
    puts(s);
    return 0;
}
