#include <stdio.h>

static char s[200005];

int main(void) {
    if (scanf("%200004s", s) != 1) return 0;
    int last[128], left = 0, best = 0;            /* last index of each character */
    for (int c = 0; c < 128; c++) last[c] = -1;
    for (int right = 0; s[right]; right++) {
        int c = s[right];
        if (last[c] >= left) left = last[c] + 1;  /* repeat inside the window: jump past it */
        last[c] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    printf("%d\n", best);
    return 0;
}
