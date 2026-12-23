#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    // sum over all subarrays of min(b): contribution of each element
    auto sumMin = [&](const vector<long long>& b) {
        vector<long long> L(n), R(n);
        vector<int> st;
        for (int i = 0; i < n; i++) {
            while (!st.empty() && b[st.back()] >= b[i]) st.pop_back();
            L[i] = i - (st.empty() ? -1 : st.back());
            st.push_back(i);
        }
        st.clear();
        for (int i = n - 1; i >= 0; i--) {
            while (!st.empty() && b[st.back()] > b[i]) st.pop_back();
            R[i] = (st.empty() ? n : st.back()) - i;
            st.push_back(i);
        }
        long long s = 0;
        for (int i = 0; i < n; i++) s += b[i] * L[i] * R[i];
        return s;
    };
    vector<long long> neg(n);
    for (int i = 0; i < n; i++) neg[i] = -a[i];
    long long sumMax = -sumMin(neg);                    // max(a) = -min(-a)
    printf("%lld\n", sumMax - sumMin(a));
}
