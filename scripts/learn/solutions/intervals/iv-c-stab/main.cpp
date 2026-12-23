#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d", &n);
    vector<int> S(n), E(n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    sort(S.begin(), S.end());
    sort(E.begin(), E.end());
    scanf("%d", &q);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        long a = upper_bound(S.begin(), S.end(), x) - S.begin();
        long b = lower_bound(E.begin(), E.end(), x) - E.begin();
        out += to_string(a - b);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
