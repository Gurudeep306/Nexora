#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    const long long MOD = 1000000007LL;
    vector<long long> L(n), R(n);
    vector<int> st;
    for (int i = 0; i < n; i++) {                       // previous strictly smaller
        while (!st.empty() && a[st.back()] >= a[i]) st.pop_back();
        L[i] = i - (st.empty() ? -1 : st.back());
        st.push_back(i);
    }
    st.clear();
    for (int i = n - 1; i >= 0; i--) {                  // next smaller or equal
        while (!st.empty() && a[st.back()] > a[i]) st.pop_back();
        R[i] = (st.empty() ? n : st.back()) - i;
        st.push_back(i);
    }
    long long total = 0;
    for (int i = 0; i < n; i++)                         // a[i] is the minimum of L*R subarrays
        total = (total + a[i] % MOD * ((L[i] * R[i]) % MOD)) % MOD;
    printf("%lld\n", total);
}
