#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    const int B = 16, FULL = (1 << B) - 1;
    vector<int> a(n), W(1 << B, -1);
    for (auto& x : a) { scanf("%d", &x); W[x] = x; }
    for (int b = 0; b < B; b++)                       // W[S] = the largest value inside S
        for (int S = 0; S <= FULL; S++)
            if (S >> b & 1) W[S] = max(W[S], W[S ^ (1 << b)]);
    string out;
    for (int i = 0; i < n; i++) out += (i ? " " : "") + to_string(W[FULL ^ a[i]]);
    puts(out.c_str());
}
