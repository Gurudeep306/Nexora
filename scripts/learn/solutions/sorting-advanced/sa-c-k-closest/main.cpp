#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    scanf("%d %d", &n, &k);
    vector<pair<long long, int>> p(n);
    for (int i = 0; i < n; i++) {
        long long x, y;
        scanf("%lld %lld", &x, &y);
        p[i] = {x * x + y * y, i + 1};
    }
    nth_element(p.begin(), p.begin() + (k - 1), p.end());   // the k smallest first
    sort(p.begin(), p.begin() + k);                          // then order only them
    string s;
    for (int i = 0; i < k; i++) { if (i) s += ' '; s += to_string(p[i].second); }
    puts(s.c_str());
}
