#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    queue<pair<int, int>> q;                    // (priority, job)
    int cnt[10] = {0};
    for (int i = 0; i < n; i++) { int p; scanf("%d", &p); q.push({p, i}); cnt[p]++; }
    int minutes = 0;
    while (true) {
        auto [p, i] = q.front();
        q.pop();
        bool higher = false;
        for (int x = p + 1; x <= 9; x++) if (cnt[x]) higher = true;
        if (higher) { q.push({p, i}); continue; }   // a more urgent job waits: go to the back
        minutes++;
        cnt[p]--;
        if (i == m) break;
    }
    printf("%d\n", minutes);
}
