#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    vector<long long> st;
    string out;
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[0] == 'p' && op[1] == 'u') {          // push x
            long long x;
            scanf("%lld", &x);
            st.push_back(x);
        } else if (op[0] == 'p') {                   // pop
            if (st.empty()) out += "EMPTY\n";
            else { out += to_string(st.back()) + "\n"; st.pop_back(); }
        } else if (op[0] == 't') {                   // top
            out += st.empty() ? "EMPTY\n" : to_string(st.back()) + "\n";
        } else {                                     // size
            out += to_string(st.size()) + "\n";
        }
    }
    fputs(out.c_str(), stdout);
}
