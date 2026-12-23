#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d", &n);
    vector<int> S(n), E(n);
    for (int i = 0; i < n; i++) scanf("%d %d", &S[i], &E[i]);
    scanf("%d", &q);
    string out;
    while (q--) {
        int x;
        scanf("%d", &x);
        int i = int(upper_bound(S.begin(), S.end(), x) - S.begin()) - 1;
        if (i >= 0 && x <= E[i]) out += to_string(S[i]) + " " + to_string(E[i]) + "\n";
        else out += "-1\n";
    }
    fputs(out.c_str(), stdout);
}
