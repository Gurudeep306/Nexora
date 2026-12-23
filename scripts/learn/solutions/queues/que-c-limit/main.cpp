#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long lim;
    scanf("%d %lld", &n, &lim);
    vector<long long> a(n);
    for (auto &x : a) scanf("%lld", &x);
    deque<int> mx, mn;                          // decreasing values / increasing values
    int lo = 0, best = 0;
    for (int hi = 0; hi < n; hi++) {
        while (!mx.empty() && a[mx.back()] <= a[hi]) mx.pop_back();
        while (!mn.empty() && a[mn.back()] >= a[hi]) mn.pop_back();
        mx.push_back(hi);
        mn.push_back(hi);
        while (a[mx.front()] - a[mn.front()] > lim) {   // too wide: shrink from the left
            lo++;
            if (mx.front() < lo) mx.pop_front();
            if (mn.front() < lo) mn.pop_front();
        }
        best = max(best, hi - lo + 1);
    }
    printf("%d\n", best);
}
