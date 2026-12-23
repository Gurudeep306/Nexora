#include <stdio.h>
#include <ctype.h>

static char line[200010], d[200010];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) line[0] = 0;
    int n = 0;
    for (char *p = line; *p; p++)
        if (isalnum((unsigned char)*p)) d[n++] = tolower((unsigned char)*p);
    int front = 0, back = n - 1;        /* the deque is d[front..back] */
    while (front < back) {
        if (d[front++] != d[back--]) { puts("NO"); return 0; }   /* mirror characters differ */
    }
    puts("YES");
    return 0;
}
