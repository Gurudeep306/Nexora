#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int changes = 0;
    for (int i = 0, j = (int) s.size() - 1; i < j; i++, j--)
        if (s[i] != s[j]) changes++;
    cout << changes << '\n';
}
