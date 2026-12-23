#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        auto it = lower_bound(a.begin(), a.end(), x);
        out += (it != a.end() && *it == x) ? "YES\n" : "NO\n";
    }
    fputs(out.c_str(), stdout);
}
