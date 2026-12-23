#include <bits/stdc++.h>
using namespace std;

int parent_[7];
int find(int x) { return parent_[x] == x ? x : parent_[x] = find(parent_[x]); }

int main() {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    int cnt[7] = {0};
    for (int i = 0; i < 7; i++) parent_[i] = i;
    for (int i = 0; i < k; i++) {
        int a, b;
        if (scanf("%d %d", &a, &b) != 2) return 0;
        cnt[a]++; cnt[b]++;
        parent_[find(a)] = find(b);
    }
    int odd = 0, root = -1;
    bool joined = true;
    for (int x = 0; x < 7; x++) {
        if (!cnt[x]) continue;
        odd += cnt[x] % 2;
        if (root == -1) root = find(x);
        else if (find(x) != root) joined = false;
    }
    puts(joined && odd <= 2 ? "YES" : "NO");
}
