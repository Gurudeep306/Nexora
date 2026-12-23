#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d", &n);
    vector<int> a(n);
    for (auto& x : a) scanf("%d", &x);
    sort(a.begin(), a.end());
    scanf("%d", &m);
    string out;
    for (int i = 0; i < m; i++) {
        int h;
        scanf("%d", &h);
        if (i) out += ' ';
        out += to_string(lower_bound(a.begin(), a.end(), h) - a.begin());
    }
    out += '\n';
    fputs(out.c_str(), stdout);
}
