#include <stdio.h>
#include <stdlib.h>
#include <string.h>

/* One output buffer; each '[' remembers where its text starts and its count.
   At ']' the text from that start to the end is copied k - 1 more times in place. */
static char s[10005];
static char out[200005];

int main(void) {
    if (scanf("%10004s", s) != 1) return 0;
    int startAt[10005], count[10005], top = 0, len = 0, num = 0;
    for (int i = 0; s[i]; i++) {
        char ch = s[i];
        if (ch >= '0' && ch <= '9') num = num * 10 + (ch - '0');
        else if (ch == '[') { startAt[top] = len; count[top] = num; top++; num = 0; }   /* pause */
        else if (ch == ']') {
            top--;
            int from = startAt[top], piece = len - from;
            for (int k = 1; k < count[top]; k++) {                                      /* k copies in all */
                memcpy(out + len, out + from, piece);
                len += piece;
            }
        } else out[len++] = ch;
    }
    out[len] = 0;
    printf("%s\n", out);
    return 0;
}
