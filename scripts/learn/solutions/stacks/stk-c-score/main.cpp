#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    vector<long long> st = {0};              // running sum per nesting level
    for (char c : s) {
        if (c == '(') st.push_back(0);
        else {
            long long v = st.back();
            st.pop_back();
            st.back() += max(2 * v, 1LL);    // () = 1, (A) = 2A
        }
    }
    printf("%lld\n", st[0]);
}
