#include <bits/stdc++.h>
using namespace std;

int n;
string s;
bool pal[24][24];

long long go(int i) {
    if (i == n) return 1;
    long long total = 0;
    for (int j = i; j < n; j++)
        if (pal[i][j]) total += go(j + 1);        // first piece s[i..j], then cut the rest
    return total;
}

int main() {
    cin >> s; n = s.size();
    for (int i = n - 1; i >= 0; i--)
        for (int j = i; j < n; j++)
            pal[i][j] = s[i] == s[j] && (j - i < 2 || pal[i + 1][j - 1]);
    cout << go(0) << "\n";
}
