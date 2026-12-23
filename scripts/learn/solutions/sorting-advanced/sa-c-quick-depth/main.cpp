#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    int best = 0;
    vector<array<int, 3>> st = {{0, n - 1, 1}};
    while (!st.empty()) {
        auto [lo, hi, d] = st.back();
        st.pop_back();
        if (lo >= hi) continue;
        best = max(best, d);
        long long p = a[hi];
        int i = lo - 1;
        for (int j = lo; j < hi; j++)
            if (a[j] <= p) swap(a[++i], a[j]);
        swap(a[i + 1], a[hi]);
        st.push_back({i + 2, hi, d + 1});
        st.push_back({lo, i, d + 1});
    }
    printf("%d\n", best);
}
