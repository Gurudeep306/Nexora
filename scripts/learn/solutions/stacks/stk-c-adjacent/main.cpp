#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    int k;
    cin >> s >> k;
    vector<pair<char, int>> st;                     // runs: (letter, count)
    for (char c : s) {
        if (!st.empty() && st.back().first == c) {
            if (++st.back().second == k) st.pop_back();   // the run disappears
        } else st.push_back({c, 1});
    }
    string out;
    for (auto& [c, n] : st) out.append(n, c);
    puts(out.empty() ? "EMPTY" : out.c_str());
}
