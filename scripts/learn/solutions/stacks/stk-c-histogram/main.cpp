#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<int> st;                                   // indices, heights increasing
    long long best = 0;
    for (int i = 0; i <= n; i++) {
        long long h = i == n ? 0 : a[i];              // a 0 bar at the end flushes the stack
        while (!st.empty() && a[st.back()] >= h) {
            long long height = a[st.back()];
            st.pop_back();
            long long width = st.empty() ? i : i - st.back() - 1;   // between the two lower walls
            best = max(best, height * width);
        }
        st.push_back(i);
    }
    printf("%lld\n", best);
}
