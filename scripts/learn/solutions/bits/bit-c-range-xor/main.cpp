#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> p(n + 1, 0);
    for (int i = 1; i <= n; i++) {
        int v;
        scanf("%d", &v);
        p[i] = p[i - 1] ^ v;                 // prefix XOR
    }
    int q;
    scanf("%d", &q);
    string out;
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        out += to_string(p[r] ^ p[l - 1]) + '\n';   // a[1..l-1] cancels
    }
    fputs(out.c_str(), stdout);
}
