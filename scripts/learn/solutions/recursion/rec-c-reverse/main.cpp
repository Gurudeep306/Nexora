#include <bits/stdc++.h>
using namespace std;

void rev(string &s, int i, int j) {
    if (i >= j) return;                 // 0 or 1 letters left
    swap(s[i], s[j]);
    rev(s, i + 1, j - 1);               // the middle
}

int main() {
    string s;
    cin >> s;
    rev(s, 0, (int)s.size() - 1);
    cout << s << "\n";
}
