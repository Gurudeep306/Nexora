#include <bits/stdc++.h>
using namespace std;

int main() {
    string note, mag;
    cin >> note >> mag;
    int have[26] = {};
    for (char c : mag) have[c - 'a']++;
    for (char c : note)
        if (--have[c - 'a'] < 0) { cout << "NO\n"; return 0; }
    cout << "YES\n";
}
