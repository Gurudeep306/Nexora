#include <stdio.h>

static char s[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    long long open = 0, add = 0;
    for (int i = 0; s[i]; i++) {
        if (s[i] == '(') open++;
        else if (open > 0) open--;     /* closes the nearest open bracket */
        else add++;                    /* nothing to close: insert a '(' for it */
    }
    printf("%lld\n", add + open);      /* each still-open bracket needs a ')' */
    return 0;
}
