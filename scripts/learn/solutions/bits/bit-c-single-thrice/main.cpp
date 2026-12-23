#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    for (int &v : a) scanf("%d", &v);
    int ans = 0;
    for (int b = 0; b < 31; b++) {
        int c = 0;
        for (int v : a) c += v >> b & 1;    // ones at bit b
        if (c % 3) ans |= 1 << b;           // triples add 0 or 3; the leftover is the single
    }
    printf("%d\n", ans);
}
