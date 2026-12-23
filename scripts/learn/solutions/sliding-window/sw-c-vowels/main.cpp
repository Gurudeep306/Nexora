#include <bits/stdc++.h>
using namespace std;

int main() {
    int k;
    string s;
    cin >> k >> s;
    auto v = [](char ch) { return ch == 'a' || ch == 'e' || ch == 'i' || ch == 'o' || ch == 'u'; };
    int c = 0;
    for (int i = 0; i < k; i++) c += v(s[i]);
    int best = c;
    for (int r = k; r < (int)s.size(); r++) {
        c += v(s[r]) - v(s[r - k]);                  // the letter entering minus the letter leaving
        best = max(best, c);
    }
    cout << best << '\n';
}
