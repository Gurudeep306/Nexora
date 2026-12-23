#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);
    string s;
    cin >> s;
    int n = s.size(), i = 0, j = 1, k = 0;   // two candidate starts, k letters agree
    while (i < n && j < n && k < n) {
        char a = s[(i + k) % n], b = s[(j + k) % n];
        if (a == b) { k++; continue; }
        if (a > b) i += k + 1;   // i .. i+k all lose
        else j += k + 1;
        if (i == j) j++;
        k = 0;
    }
    int st = min(i, j);
    cout << s.substr(st) + s.substr(0, st) << '\n';
}
