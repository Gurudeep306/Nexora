#include <bits/stdc++.h>
using namespace std;

int main() {
    long long x;
    int q;
    scanf("%lld %d", &x, &q);
    char op[8];
    while (q--) {
        int i;
        scanf("%s %d", op, &i);
        long long m = 1LL << i;                 // only bit i
        if (op[0] == 't' && op[1] == 'e') { printf("%lld\n", x >> i & 1); continue; }
        if (op[0] == 's') x |= m;               // set
        else if (op[0] == 'c') x &= ~m;         // clear
        else x ^= m;                            // toggle
        printf("%lld\n", x);
    }
}
