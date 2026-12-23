#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> res(n, 0);
    vector<int> st;
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.back()] < a[i]) {   // day i is the first warmer one
            res[st.back()] = i - st.back();
            st.pop_back();
        }
        st.push_back(i);
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(res[i]); }
    puts(out.c_str());
}
