#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    const int B = 16;
    vector<int> a(n), F(1 << B, 0);
    for (auto& x : a) { scanf("%d", &x); F[x]++; }
    for (int b = 0; b < B; b++)                       // let bit b go: add the masks without it
        for (int S = 0; S < (1 << B); S++)
            if (S >> b & 1) F[S] += F[S ^ (1 << b)];
    string out;
    for (int i = 0; i < n; i++) out += (i ? " " : "") + to_string(F[a[i]]);
    puts(out.c_str());
}
