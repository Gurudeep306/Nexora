#include <stdio.h>
#include <string.h>

char s[3005];

int main(void) {
    scanf("%3004s", s);
    int n = strlen(s);
    long long total = 0;
    for (int c = 0; c < 2 * n - 1; c++) {            /* centre: a letter or a gap */
        int l = c / 2, r = l + c % 2;
        while (l >= 0 && r < n && s[l] == s[r]) {    /* grow while the ends match */
            total++;
            l--; r++;
        }
    }
    printf("%lld\n", total);
    return 0;
}
