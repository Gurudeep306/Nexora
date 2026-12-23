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
        auto r = equal_range(a.begin(), a.end(), x);
        out += to_string(r.second - r.first);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
