#include <bits/stdc++.h>
using namespace std;

int main() {
    string line; getline(cin, line);
    bool seen[26] = {false};
    for (char ch : line)
        if (isalpha((unsigned char)ch)) seen[tolower((unsigned char)ch) - 'a'] = true;   // case does not matter
    bool ok = true;
    for (bool b : seen) if (!b) ok = false;
    cout << (ok ? "YES" : "NO") << "\n";
}
