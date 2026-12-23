#include <bits/stdc++.h>
using namespace std;

int main() {
    string s; cin >> s;
    int n = s.size(), last[26];
    for (int i = 0; i < n; i++) last[s[i] - 'a'] = i;
    vector<int> out;
    int start = 0, end = 0;
    for (int i = 0; i < n; i++) {
        end = max(end, last[s[i] - 'a']);       // this piece must reach here
        if (i == end) { out.push_back(end - start + 1); start = i + 1; }
    }
    cout << out.size() << "\n";
    for (size_t i = 0; i < out.size(); i++) cout << out[i] << (i + 1 < out.size() ? ' ' : '\n');
}
