#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    scanf("%d", &m);
    vector<long long> st;
    char tok[24];
    for (int i = 0; i < m; i++) {
        scanf("%23s", tok);
        if (tok[1] == 0 && strchr("+-*/", tok[0])) {   // a one-character operator
            long long b = st.back(); st.pop_back();     // the top is the RIGHT operand
            long long a = st.back(); st.pop_back();
            long long r = tok[0] == '+' ? a + b : tok[0] == '-' ? a - b : tok[0] == '*' ? a * b : a / b;
            st.push_back(r);                            // C++ division already rounds toward zero
        } else {
            st.push_back(atoll(tok));
        }
    }
    printf("%lld\n", st[0]);
}
