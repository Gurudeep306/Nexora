#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> a(n);
    for (auto &x : a) scanf("%lld", &x);
    vector<int> q(n);
    int h = 0, t = 0;                       // indices of negatives in the window
    string out;
    for (int i = 0; i < n; i++) {
        if (a[i] < 0) q[t++] = i;
        if (h < t && q[h] <= i - k) h++;    // slid out of the window
        if (i >= k - 1) { out += to_string(h < t ? a[q[h]] : 0); out += i + 1 == n ? '\n' : ' '; }
    }
    fputs(out.c_str(), stdout);
}
