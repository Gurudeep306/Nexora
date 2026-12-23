#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;            // compare as text: no overflow for 19-digit numbers
    cin >> s;
    string r(s.rbegin(), s.rend());
    cout << (s == r ? "YES" : "NO") << "\n";
    return 0;
}
