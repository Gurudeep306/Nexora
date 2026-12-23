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
        int r = upper_bound(a.begin(), a.end(), x) - a.begin();
        int l = lower_bound(a.begin(), a.end(), x) - a.begin();
        out += r > 0 ? to_string(a[r - 1]) : "none";
        out += ' ';
        out += l < n ? to_string(a[l]) : "none";
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
