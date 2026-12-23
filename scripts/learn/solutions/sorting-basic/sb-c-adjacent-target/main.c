#include <stdio.h>
#include <string.h>

int main(void) {
    static char a[2105], b[2105];
    if (scanf("%2100s %2100s", a, b) != 2) return 0;
    int n = strlen(a);
    static int pos[26][2100], cnt[26], used[26], p[2100];
    for (int i = 0; i < n; i++) { int c = b[i] - 'a'; pos[c][cnt[c]++] = i; }
    for (int i = 0; i < n; i++) { int c = a[i] - 'a'; p[i] = pos[c][used[c]++]; }
    long long inv = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (p[i] > p[j]) inv++;
    printf("%lld\n", inv);
    return 0;
}
