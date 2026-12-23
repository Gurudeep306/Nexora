#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> res(n), st;
    for (int i = n - 1; i >= 0; i--) {
        long long cnt = 0;
        while (!st.empty() && st.back() < a[i]) { st.pop_back(); cnt++; }  // all visible
        if (!st.empty()) cnt++;                                           // the first taller one
        res[i] = cnt;
        st.push_back(a[i]);
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(res[i]); }
    puts(out.c_str());
}
