#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    vector<int> st = {-1};                  // a wall before the string
    int best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') { st.push_back(i); continue; }
        st.pop_back();
        if (st.empty()) st.push_back(i);    // unmatched ')' is the new wall
        else best = max(best, i - st.back());
    }
    printf("%d\n", best);
}
