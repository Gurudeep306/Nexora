#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        int x, y;
        scanf("%d %d", &x, &y);
        uint32_t a = x, b = y;
        while (b) {
            uint32_t carry = (a & b) << 1;   // where 1 + 1 makes a carry
            a ^= b;                          // the sum without carries
            b = carry;
        }
        printf("%d\n", (int32_t)a);
    }
}
