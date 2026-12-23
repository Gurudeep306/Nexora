#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int last[26] = {0};
    for (int i = 0; i < (int)s.size(); i++) last[s[i] - 'a'] = i;
    string st;
    bool used[26] = {false};
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (used[c - 'a']) continue;
        // a bigger letter can go if it appears again later
        while (!st.empty() && st.back() > c && last[st.back() - 'a'] > i) {
            used[st.back() - 'a'] = false;
            st.pop_back();
        }
        st.push_back(c);
        used[c - 'a'] = true;
    }
    puts(st.c_str());
}
