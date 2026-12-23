#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    int x = 0;
    for (int i = 0; i < n; i++) {
        int v;
        scanf("%d", &v);
        x ^= v;                 // pairs cancel: a ^ a = 0
    }
    printf("%d\n", x);
}
