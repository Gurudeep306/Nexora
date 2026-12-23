#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> res(n, -1);
    vector<int> st;
    for (int k = 0; k < 2 * n; k++) {                 // two laps around the circle
        int i = k % n;
        while (!st.empty() && a[st.back()] < a[i]) { res[st.back()] = a[i]; st.pop_back(); }
        if (k < n) st.push_back(i);                   // push only on the first lap
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(res[i]); }
    puts(out.c_str());
}
