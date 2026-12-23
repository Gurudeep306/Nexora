#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    int x = 0;
    for (int i = 0; i <= n; i++) x ^= i;        // everything that should be there
    for (int i = 0; i < n; i++) {
        int v;
        scanf("%d", &v);
        x ^= v;                                 // everything that is there cancels
    }
    printf("%d\n", x);
}
