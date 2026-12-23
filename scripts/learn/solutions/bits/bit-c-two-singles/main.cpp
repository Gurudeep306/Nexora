#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<int> a(n);
    int x = 0;
    for (int &v : a) { scanf("%d", &v); x ^= v; }   // x = p ^ q
    int low = x & -x;                               // a bit where p and q differ
    int p = 0, q = 0;
    for (int v : a) (v & low ? p : q) ^= v;         // split by that bit; pairs cancel in each group
    printf("%d %d\n", min(p, q), max(p, q));
}
