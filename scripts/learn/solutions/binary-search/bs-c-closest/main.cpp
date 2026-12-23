#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, q;
    scanf("%d %d", &n, &q);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    string out;
    while (q--) {
        long long x;
        scanf("%lld", &x);
        int i = lower_bound(a.begin(), a.end(), x) - a.begin();
        long long best = i > 0 ? a[i - 1] : a[i];
        if (i < n && llabs(a[i] - x) < llabs(best - x)) best = a[i];
        out += to_string(best);
        out += '\n';
    }
    fputs(out.c_str(), stdout);
}
