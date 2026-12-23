#include <bits/stdc++.h>
using namespace std;

int main() {
    string s, part;
    cin >> s;
    vector<string> st;                          // folders from the root down
    stringstream ss(s);
    while (getline(ss, part, '/')) {
        if (part.empty() || part == ".") continue;
        if (part == "..") { if (!st.empty()) st.pop_back(); }
        else st.push_back(part);
    }
    string out;
    for (auto& f : st) out += "/" + f;
    puts(out.empty() ? "/" : out.c_str());
}
