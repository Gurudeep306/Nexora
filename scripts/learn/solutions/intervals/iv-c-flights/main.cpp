#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> d(n + 2, 0);
    while (k--) {
        int a, b, c;
        scanf("%d %d %d", &a, &b, &c);
        d[a] += c;
        d[b + 1] -= c;
    }
    string out;
    long long run = 0;
    for (int i = 1; i <= n; i++) {
        run += d[i];
        out += to_string(run);
        out += i < n ? ' ' : '\n';
    }
    fputs(out.c_str(), stdout);
}
