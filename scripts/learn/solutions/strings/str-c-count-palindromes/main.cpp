#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    int n = s.size();
    long long total = 0;
    for (int c = 0; c < n; c++)
        for (int e = 0; e < 2; e++)
            for (int lo = c, hi = c + e; lo >= 0 && hi < n && s[lo] == s[hi]; lo--, hi++) total++;
    cout << total << '\n';
}
