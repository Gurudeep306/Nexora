#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    long long m, k;
    scanf("%d %lld %lld", &n, &m, &k);
    vector<int> b(n);
    for (auto& x : b) scanf("%d", &x);
    if (m * k > n) { puts("-1"); return 0; }
    auto made = [&](int day) {
        long long cnt = 0, run = 0;
        for (int x : b) {
            if (x <= day) { if (++run == k) { cnt++; run = 0; } }
            else run = 0;
        }
        return cnt;
    };
    int lo = *min_element(b.begin(), b.end()), hi = *max_element(b.begin(), b.end());
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (made(mid) >= m) hi = mid; else lo = mid + 1;
    }
    printf("%d\n", lo);
}
