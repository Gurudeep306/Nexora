#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    scanf("%d %d", &n, &m);
    vector<long long> res(n, 0);
    vector<int> st;                                   // the call stack
    long long prev = 0;                               // first time unit not yet charged
    char kind[8];
    for (int i = 0; i < m; i++) {
        int id;
        long long t;
        scanf("%d %7s %lld", &id, kind, &t);
        if (kind[0] == 's') {
            if (!st.empty()) res[st.back()] += t - prev;   // pause the caller
            st.push_back(id);
            prev = t;
        } else {
            res[st.back()] += t - prev + 1;                // the end is at the END of unit t
            st.pop_back();
            prev = t + 1;
        }
    }
    string out;
    for (int i = 0; i < n; i++) { if (i) out += ' '; out += to_string(res[i]); }
    puts(out.c_str());
}
