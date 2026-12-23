#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();
    reverse(s.begin(), s.end());                     // words in place, letters backwards
    for (size_t i = 0; i < s.size();) {
        size_t j = i;
        while (j < s.size() && s[j] != ' ') j++;
        reverse(s.begin() + i, s.begin() + j);       // fix each word
        i = j + 1;
    }
    cout << s << '\n';
}
