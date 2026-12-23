#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    int n = s.size(), last[26] = {};
    for (int i = 0; i < n; i++) last[s[i] - 'a'] = i;
    string st;
    bool in[26] = {};
    for (int i = 0; i < n; i++) {
        int c = s[i] - 'a';
        if (in[c]) continue;                            // already placed earlier
        while (!st.empty() && st.back() > s[i] && last[st.back() - 'a'] > i) {
            in[st.back() - 'a'] = false;                // it comes again later
            st.pop_back();
        }
        st.push_back(s[i]); in[c] = true;
    }
    cout << st << "\n";
}
