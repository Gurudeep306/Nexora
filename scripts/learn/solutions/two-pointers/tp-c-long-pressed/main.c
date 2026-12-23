#include <stdio.h>
#include <string.h>

static char name[200010], typed[200010];

int main(void) {
    if (scanf("%200005s %200005s", name, typed) != 2) return 0;
    size_t i = 0, n = strlen(name), ok = 1;
    for (size_t j = 0; typed[j]; j++) {
        if (i < n && name[i] == typed[j]) i++;
        else if (j > 0 && typed[j] == typed[j - 1]) continue;
        else { ok = 0; break; }
    }
    puts(ok && i == n ? "YES" : "NO");
    return 0;
}
