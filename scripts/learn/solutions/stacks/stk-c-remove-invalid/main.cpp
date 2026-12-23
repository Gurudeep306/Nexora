#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    vector<char> kill(s.size(), 0);
    vector<int> st;                              // indices of open '(' not yet matched
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') st.push_back(i);
        else if (s[i] == ')') {
            if (!st.empty()) st.pop_back();
            else kill[i] = 1;                    // a ')' with no partner
        }
    }
    for (int i : st) kill[i] = 1;                // '(' left open at the end
    string out;
    for (int i = 0; i < (int)s.size(); i++) if (!kill[i]) out += s[i];
    puts(out.empty() ? "EMPTY" : out.c_str());
}
