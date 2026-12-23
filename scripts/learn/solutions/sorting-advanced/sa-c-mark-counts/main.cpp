#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    int cnt[101] = {0};
    for (int i = 0; i < n; i++) { int x; scanf("%d", &x); cnt[x]++; }
    for (int m = 0; m <= 100; m++)
        if (cnt[m]) printf("%d %d\n", m, cnt[m]);
}
