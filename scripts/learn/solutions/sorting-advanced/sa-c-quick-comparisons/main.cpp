#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    long long cnt = 0;
    vector<pair<int, int>> st = {{0, n - 1}};
    while (!st.empty()) {
        auto [lo, hi] = st.back();
        st.pop_back();
        if (lo >= hi) continue;
        long long p = a[hi];
        int i = lo - 1;
        for (int j = lo; j < hi; j++) {
            cnt++;
            if (a[j] <= p) swap(a[++i], a[j]);
        }
        swap(a[i + 1], a[hi]);
        st.push_back({i + 2, hi});
        st.push_back({lo, i});
    }
    printf("%lld\n", cnt);
}
