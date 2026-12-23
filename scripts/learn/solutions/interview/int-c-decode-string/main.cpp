#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    vector<pair<string, int>> st;              // (text paused at this level, repeat count)
    string cur; int num = 0;
    for (char ch : s) {
        if (isdigit(ch)) num = num * 10 + (ch - '0');
        else if (ch == '[') { st.push_back({cur, num}); cur.clear(); num = 0; }   // pause
        else if (ch == ']') {
            auto [prev, k] = st.back(); st.pop_back();
            string rep;
            rep.reserve(prev.size() + cur.size() * k);
            rep = prev;
            for (int i = 0; i < k; i++) rep += cur;                               // resume with k copies
            cur = move(rep);
        } else cur += ch;
    }
    cout << cur << "\n";
}
