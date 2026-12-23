#include <bits/stdc++.h>
using namespace std;

int main() {
    int t;
    scanf("%d", &t);
    while (t--) {
        uint32_t x, ans = 0;
        scanf("%u", &x);
        for (int i = 0; i < 32; i++) {
            ans = (ans << 1) | (x & 1);    // take x's lowest bit, push it onto ans
            x >>= 1;
        }
        printf("%u\n", ans);
    }
}
