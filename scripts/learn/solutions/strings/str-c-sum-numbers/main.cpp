#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    cin >> s;
    long long total = 0, cur = 0;
    for (char c : s) {
        if (isdigit((unsigned char) c)) cur = cur * 10 + (c - '0');
        else { total += cur; cur = 0; }
    }
    total += cur;
    cout << total << '\n';
}
