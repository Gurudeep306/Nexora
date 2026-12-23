#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    vector<int> counts;
    vector<string> saved;
    string cur;
    int k = 0;
    for (char c : s) {
        if (isdigit((unsigned char)c)) k = k * 10 + (c - '0');
        else if (c == '[') { counts.push_back(k); saved.push_back(cur); cur.clear(); k = 0; }
        else if (c == ']') {
            string inner = cur;                       // the innermost bracket's text
            cur = saved.back(); saved.pop_back();
            for (int t = counts.back(); t > 0; t--) cur += inner;
            counts.pop_back();
        } else cur += c;
    }
    puts(cur.c_str());
}
