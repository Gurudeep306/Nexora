#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> S(n), E(n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    sort(S.begin(), S.end());
    sort(E.begin(), E.end());
    int cnt = 0, best = 0, at = 0, j = 0;
    for (int s : S) {
        while (E[j] <= s) { j++; cnt--; }
        cnt++;
        if (cnt > best) { best = cnt; at = s; }
    }
    printf("%d %d\n", best, at);
}
