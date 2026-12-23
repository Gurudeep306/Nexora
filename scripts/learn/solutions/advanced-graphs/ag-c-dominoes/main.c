#include <stdio.h>

static int parent[7];
static int find(int x) { return parent[x] == x ? x : (parent[x] = find(parent[x])); }

int main(void) {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    int cnt[7] = {0};
    for (int i = 0; i < 7; i++) parent[i] = i;
    for (int i = 0; i < k; i++) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) return 0;
        cnt[a]++; cnt[b]++;
        parent[find(a)] = find(b);
    }
    int odd = 0, root = -1, joined = 1;
    for (int x = 0; x < 7; x++) {
        if (!cnt[x]) continue;
        odd += cnt[x] % 2;
        if (root == -1) root = find(x);
        else if (find(x) != root) joined = 0;
    }
    puts(joined && odd <= 2 ? "YES" : "NO");
    return 0;
}
