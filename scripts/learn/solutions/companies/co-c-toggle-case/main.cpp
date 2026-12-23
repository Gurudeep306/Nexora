#include <bits/stdc++.h>
using namespace std;

int main() {
    string line; getline(cin, line);
    for (char &ch : line) {
        if (isupper((unsigned char)ch)) ch = tolower((unsigned char)ch);
        else if (islower((unsigned char)ch)) ch = toupper((unsigned char)ch);   // others unchanged
    }
    cout << line << "\n";
}
