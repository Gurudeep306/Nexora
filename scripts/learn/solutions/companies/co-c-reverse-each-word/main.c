#include <stdio.h>
#include <string.h>

static char line[200010];

int main(void) {
    if (!fgets(line, sizeof line, stdin)) return 0;
    int n = strlen(line);
    while (n > 0 && (line[n - 1] == '\n' || line[n - 1] == '\r')) line[--n] = 0;
    for (int i = 0; i < n; ) {
        int j = i;
        while (j < n && line[j] != ' ') j++;               /* the word is line[i..j) */
        for (int a = i, b = j - 1; a < b; a++, b--) { char t = line[a]; line[a] = line[b]; line[b] = t; }
        i = j + 1;
    }
    printf("%s\n", line);
    return 0;
}
