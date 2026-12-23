#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> st;
    long long third = LLONG_MIN;                     // best "2" so far
    for (int i = n - 1; i >= 0; i--) {
        if (a[i] < third) { puts("YES"); return 0; } // a[i] is the "1"
        while (!st.empty() && st.back() < a[i]) { third = st.back(); st.pop_back(); }
        st.push_back(a[i]);
    }
    puts("NO");
}
