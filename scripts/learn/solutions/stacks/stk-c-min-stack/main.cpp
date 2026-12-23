#include <bits/stdc++.h>
using namespace std;

int main() {
    int q;
    scanf("%d", &q);
    vector<pair<long long, long long>> st;          // (value, minimum at push time)
    string out;
    char op[8];
    while (q--) {
        scanf("%7s", op);
        if (op[1] == 'u') {
            long long x;
            scanf("%lld", &x);
            st.push_back({x, st.empty() ? x : min(x, st.back().second)});
        } else if (op[0] == 'p') {
            if (st.empty()) out += "EMPTY\n"; else st.pop_back();
        } else if (op[0] == 't') {
            out += st.empty() ? "EMPTY\n" : to_string(st.back().first) + "\n";
        } else {
            out += st.empty() ? "EMPTY\n" : to_string(st.back().second) + "\n";
        }
    }
    fputs(out.empty() ? "NONE\n" : out.c_str(), stdout);
}
