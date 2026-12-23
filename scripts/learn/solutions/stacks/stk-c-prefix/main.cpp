#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    scanf("%d", &m);
    vector<string> toks(m);
    char buf[24];
    for (auto& t : toks) { scanf("%23s", buf); t = buf; }
    vector<long long> st;
    for (int i = m - 1; i >= 0; i--) {                 // right to left
        const string& t = toks[i];
        if (t.size() == 1 && strchr("+-*/", t[0])) {
            long long a = st.back(); st.pop_back();    // the top is the LEFT operand
            long long b = st.back(); st.pop_back();
            char op = t[0];
            st.push_back(op == '+' ? a + b : op == '-' ? a - b : op == '*' ? a * b : a / b);
        } else {
            st.push_back(stoll(t));
        }
    }
    printf("%lld\n", st[0]);
}
