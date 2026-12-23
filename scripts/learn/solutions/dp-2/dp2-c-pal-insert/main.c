#include <stdio.h>
#include <string.h>

char s[2005];
int below[2005], cur[2005];

int main(void) {
    scanf("%2004s", s);
    int n = strlen(s);
    for (int i = n - 1; i >= 0; i--) {
        cur[i] = 0;
        for (int j = i + 1; j < n; j++) {
            if (s[i] == s[j]) cur[j] = j - 1 >= i + 1 ? below[j - 1] : 0;      /* ends already mirror */
            else cur[j] = 1 + (below[j] < cur[j - 1] ? below[j] : cur[j - 1]); /* give one end a partner */
        }
        memcpy(below, cur, sizeof(int) * n);
    }
    printf("%d\n", below[n - 1]);
    return 0;
}
