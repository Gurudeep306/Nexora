#include <bits/stdc++.h>
using namespace std;

int main() {
    string line; getline(cin, line);
    int v = 0, c = 0;
    for (char ch : line) {
        if (!isalpha((unsigned char)ch)) continue;               // digits, spaces, punctuation: neither
        char l = tolower((unsigned char)ch);
        if (string("aeiou").find(l) != string::npos) v++; else c++;
    }
    cout << v << " " << c << "\n";
}
