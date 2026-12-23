#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> res(n);
    vector<int> st;                                      // days with decreasing prices
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] <= a[i]) st.pop_back();
        res[i] = st.empty() ? i + 1 : i - st.back();     // back to the previous higher day
        st.push_back(i);
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(res[i]); }
    puts(out.c_str());
}
