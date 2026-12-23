#include <stdio.h>

#define CAP 2048
int pr[CAP], job[CAP];       /* circular queue of (priority, job); never more than n entries */

int main(void) {
    int n, m, cnt[10] = {0};
    scanf("%d %d", &n, &m);
    for (int i = 0; i < n; i++) { scanf("%d", &pr[i]); job[i] = i; cnt[pr[i]]++; }
    int head = 0, size = n, minutes = 0;
    while (1) {
        int p = pr[head], i = job[head];
        head = (head + 1) % CAP;
        size--;
        int higher = 0;
        for (int x = p + 1; x <= 9; x++) if (cnt[x]) higher = 1;
        if (higher) {                               /* a more urgent job waits: go to the back */
            int back = (head + size) % CAP;
            pr[back] = p;
            job[back] = i;
            size++;
            continue;
        }
        minutes++;
        cnt[p]--;
        if (i == m) break;
    }
    printf("%d\n", minutes);
    return 0;
}
