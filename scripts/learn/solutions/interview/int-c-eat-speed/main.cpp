#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    int n;
    long long h;
    cin >> n >> h;
    vector<long long> p(n);
    for (auto& x : p) cin >> x;
    auto hours = [&](long long s) {               // total hours at speed s
        long long t = 0;
        for (long long x : p) t += (x + s - 1) / s;
        return t;
    };
    long long lo = 1, hi = *max_element(p.begin(), p.end());
    while (lo < hi) {                             // first speed that works
        long long mid = lo + (hi - lo) / 2;
        if (hours(mid) <= h) hi = mid;
        else lo = mid + 1;
    }
    cout << lo << '\n';
}
