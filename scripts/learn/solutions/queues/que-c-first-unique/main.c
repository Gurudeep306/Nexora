#include <stdio.h>
#include <string.h>

static char s[200005], q[200005], out[200005];

int main(void) {
    scanf("%200000s", s);
    int n = strlen(s), cnt[26] = {0};
    int head = 0, tail = 0;                          /* the queue is q[head .. tail-1] */
    for (int i = 0; i < n; i++) {
        cnt[s[i] - 'a']++;
        q[tail++] = s[i];
        while (head < tail && cnt[q[head] - 'a'] > 1) head++;   /* repeated: never unique again */
        out[i] = head < tail ? q[head] : '#';
    }
    out[n] = 0;
    puts(out);
    return 0;
}
