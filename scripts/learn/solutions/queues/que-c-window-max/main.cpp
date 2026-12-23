#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<long long> a(n);
    for (auto &x : a) scanf("%lld", &x);
    vector<int> d(n);
    int h = 0, t = 0;                               // deque of indices d[h..t-1], values decreasing
    string out;
    for (int i = 0; i < n; i++) {
        while (h < t && a[d[t - 1]] <= a[i]) t--;  // dominated: can never be the maximum
        d[t++] = i;
        if (d[h] <= i - k) h++;                    // the front left the window
        if (i >= k - 1) { out += to_string(a[d[h]]); out += i + 1 == n ? '\n' : ' '; }
    }
    fputs(out.c_str(), stdout);
}
