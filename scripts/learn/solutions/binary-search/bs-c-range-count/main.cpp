#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    sort(a.begin(), a.end());
    string out;
    while (q--) {
        int l, r;
        scanf("%d %d", &l, &r);
        out += to_string(upper_bound(a.begin(), a.end(), r) - lower_bound(a.begin(), a.end(), l));
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
