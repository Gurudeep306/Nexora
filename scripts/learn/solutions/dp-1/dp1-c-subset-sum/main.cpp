#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, t; scanf("%d %d", &n, &t);
    bitset<100001> can;                             // can[s]: some subset makes s
    can[0] = 1;
    for (int i = 0; i < n; i++) {
        int x; scanf("%d", &x);
        can |= can << x;                            // keep every total, and add x to each
    }
    puts(can[t] ? "YES" : "NO");
}
