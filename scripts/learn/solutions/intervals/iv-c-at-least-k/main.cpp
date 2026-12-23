#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> d(1000002, 0);
    for (int i = 0; i < n; i++) {
        int s, e;
        scanf("%d %d", &s, &e);
        d[s]++;
        d[e + 1]--;
    }
    int k;
    scanf("%d", &k);
    int run = 0, cnt = 0;
    for (int x = 0; x <= 1000000; x++) {
        run += d[x];
        if (run >= k) cnt++;
    }
    printf("%d\n", cnt);
}
