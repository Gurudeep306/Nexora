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
        int L = lower_bound(a.begin(), a.end(), x) - a.begin();
        int R = upper_bound(a.begin(), a.end(), x) - a.begin();
        if (L < R) out += to_string(L) + " " + to_string(R - 1) + "\n";
        else out += "-1 -1\n";
    }
    fputs(out.c_str(), stdout);
}
