#include <bits/stdc++.h>
using namespace std;

int main() {
    long long k;
    string s;
    getline(cin, s);
    k = stoll(s) % 26;
    getline(cin, s);
    if (!s.empty() && s.back() == '\r') s.pop_back();
    for (char &c : s) {
        if (c >= 'a' && c <= 'z') c = 'a' + (c - 'a' + k) % 26;
        else if (c >= 'A' && c <= 'Z') c = 'A' + (c - 'A' + k) % 26;
    }
    cout << s << '\n';
}
