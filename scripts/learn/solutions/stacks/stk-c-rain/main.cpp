#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<int> st;                                     // bars with falling heights
    long long water = 0;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] < a[i]) {
            long long floor_h = a[st.back()];
            st.pop_back();
            if (st.empty()) break;                      // no left wall: nothing is held
            int left = st.back();
            water += (min(a[left], a[i]) - floor_h) * (i - left - 1);   // one layer
        }
        st.push_back(i);
    }
    printf("%lld\n", water);
}
