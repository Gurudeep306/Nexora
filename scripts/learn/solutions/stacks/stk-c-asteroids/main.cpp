#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    scanf("%d", &n);
    vector<long long> a(n);
    for (auto& x : a) scanf("%lld", &x);
    vector<long long> st;
    for (long long x : a) {
        bool alive = true;
        while (alive && x < 0 && !st.empty() && st.back() > 0) {   // a head-on meeting
            if (st.back() < -x) st.pop_back();                      // the right-mover explodes
            else { if (st.back() == -x) st.pop_back(); alive = false; }
        }
        if (alive) st.push_back(x);
    }
    if (st.empty()) { puts("EMPTY"); return 0; }
    string out;
    for (size_t i = 0; i < st.size(); i++) { if (i) out += ' '; out += to_string(st[i]); }
    puts(out.c_str());
}
